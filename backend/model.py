"""Definisi model — disalin tanpa perubahan arsitektur dari notebook final
(`TA_Efisiensi_GradCAM_Colab`, sel 4): VGG19 (A) -> + MS-CLA + kNN-8 GCN (B) -> + head biner Mild (C).
Satu-satunya perubahan: bobot ImageNet tidak diunduh (diambil dari checkpoint)."""
import torch, torch.nn as nn, torch.nn.functional as F
from torchvision import models

K = 5
CFG = dict(d=128, knn=8, dropout=0.4)

def vgg19_features():
    # Bobot ImageNet TIDAK perlu diunduh: seluruh bobot diambil dari checkpoint hasil latih.
    return models.vgg19(weights=None).features


class VGG19Baseline(nn.Module):            # tahap A (identik V5): blok 1-5 -> GAP -> Dropout -> Linear(512,5)
    def __init__(self, dropout=0.4):
        super().__init__(); f = vgg19_features()
        self.block1, self.block2, self.block3, self.block4, self.block5 = f[0:5], f[5:10], f[10:19], f[19:28], f[28:37]
        self.drop = nn.Dropout(dropout); self.fc = nn.Linear(512, K)
    def blocks(self): return [self.block1, self.block2, self.block3, self.block4, self.block5]
    def backbone_params(self): return [p for b in self.blocks() for p in b.parameters()]
    def forward(self, x):
        for b in self.blocks(): x = b(x)
        return self.fc(self.drop(x.mean((2, 3))))

class LKCA(nn.Module):                      # large-kernel convolution attention: DW5x5 -> DW7x7 (dilasi 3) -> 1x1, dikalikan ke X
    def __init__(s, d):
        super().__init__(); s.pre = nn.Conv2d(d, d, 1); s.dw = nn.Conv2d(d, d, 5, padding=2, groups=d); s.dwd = nn.Conv2d(d, d, 7, padding=9, groups=d, dilation=3)
        s.pw = nn.Conv2d(d, d, 1); s.post = nn.Conv2d(d, d, 1)
    def forward(s, x): x = F.gelu(s.pre(x)); return F.gelu(s.post(s.pw(s.dwd(s.dw(x))) * x))
class CAB(nn.Module):                       # context attention block: BN->LKCA (+res), BN->MLP (+res)
    def __init__(s, d, r=2):
        super().__init__(); s.n1, s.n2 = nn.BatchNorm2d(d), nn.BatchNorm2d(d); s.att = LKCA(d)
        s.m1, s.mdw, s.m2 = nn.Conv2d(d, d * r, 1), nn.Conv2d(d * r, d * r, 3, padding=1, groups=d * r), nn.Conv2d(d * r, d, 1)
    def forward(s, x): x = x + s.att(s.n1(x)); return x + s.m2(F.gelu(s.mdw(s.m1(s.n2(x)))))
class MSCLA(nn.Module):
    """MS-CLA gaya CSCA: F3,F4,F5 -> proyeksi -> resample ke resolusi F3 -> peta multiskala bersama F_ms -> CAB (bobot bersama) per skala -> rata-rata.
    Tanpa gerbang nol: keluarannya langsung dipakai graf."""
    def __init__(s, cins=(256, 512, 512), d=128):
        super().__init__(); s.proj = nn.ModuleList([nn.Sequential(nn.Conv2d(c, d, 1), nn.GroupNorm(8, d), nn.GELU()) for c in cins])
        s.ms = nn.Conv2d(len(cins) * d, d, 1); s.fuse = nn.Conv2d(2 * d, d, 1); s.cab = CAB(d)
    def forward(s, feats):
        size = feats[0].shape[-2:]; Fs = [F.interpolate(p(f), size=size, mode="bilinear", align_corners=False) if f.shape[-2:] != size else p(f) for p, f in zip(s.proj, feats)]
        Fms = s.ms(torch.cat(Fs, 1)); return sum(s.cab(s.fuse(torch.cat([f, Fms], 1))) for f in Fs) / len(Fs)

def knn_adj(x, k):                          # graf kNN cosine per citra, D^-1/2 (A+I) D^-1/2 (dense)
    with torch.no_grad():
        B, n, _ = x.shape; k = min(k, n - 1); xn = F.normalize(x, dim=-1); S = xn @ xn.transpose(1, 2); S.diagonal(dim1=1, dim2=2).fill_(-2.0); v, i = S.topk(k, -1)
        Am = torch.zeros_like(S).scatter_(-1, i, (v + 1) / 2); Am = torch.maximum(Am, Am.transpose(1, 2)) + torch.eye(n, device=x.device); dg = Am.sum(-1).rsqrt()
        return Am * dg.unsqueeze(-1) * dg.unsqueeze(-2)
class GCNLayer(nn.Module):
    def __init__(s, d): super().__init__(); s.lin = nn.Linear(d, d); s.ln = nn.LayerNorm(d)
    def forward(s, h, Am): return h + F.gelu(s.ln(Am @ s.lin(h)))

class HybridNet(nn.Module):
    """VGG19 + MS-CLA + GCN (tahap B) ; mtl=True menambah head biner Mild vs Non-Mild (tahap C).
    logit5 = head V5 (GAP-F5) + head graf (nol di awal -> awal identik tahap A) ; logit_bin = Linear([GAP-F5 ; graf]) (nol di awal)."""
    def __init__(s, mtl=False, d=None, k=None, drop=None):
        super().__init__(); d, k, drop = d or CFG["d"], k or CFG["knn"], drop or CFG["dropout"]; s.mtl, s.k = mtl, k
        s.vgg = VGG19Baseline(drop); s.mscla = MSCLA(d=d); s.gcn = nn.ModuleList([GCNLayer(d), GCNLayer(d)]); s.gdrop = nn.Dropout(drop); s.gfc = nn.Linear(2 * d, K)
        nn.init.zeros_(s.gfc.weight); nn.init.zeros_(s.gfc.bias)
        if mtl: s.bin = nn.Linear(512 + 2 * d, 1); nn.init.zeros_(s.bin.weight); nn.init.zeros_(s.bin.bias)
    def graph_params(s): return [p for n, p in s.named_parameters() if not n.startswith("vgg.")]
    def forward(s, x):
        fs, h = [], x
        for b in s.vgg.blocks(): h = b(h); fs.append(h)
        f3, f4, f5 = fs[2:]; gap = s.vgg.drop(f5.mean((2, 3))); out = s.vgg.fc(gap)
        z = s.mscla([f3, f4, f5]); z = F.avg_pool2d(z, 2).flatten(2).transpose(1, 2)                       # (B, 576, d) pada 384 px
        with torch.autocast(x.device.type, enabled=False):
            z = z.float(); Am = knn_adj(z, s.k)
            for l in s.gcn: z = l(z, Am)
            gp = s.gdrop(torch.cat([z.mean(1), z.amax(1)], 1)); lg = out.float() + s.gfc(gp)
            if not s.mtl: return lg
            return lg, s.bin(torch.cat([gap.float(), gp], 1)).squeeze(1)

