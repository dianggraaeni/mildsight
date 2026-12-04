"""Inferensi MildSight: preprocessing identik pelatihan, TTA flip, titik operasi, Grad-CAM (F5),
peta MS-CLA, dan graf kNN-8 dari model yang sebenarnya (bukan ilustrasi)."""
import base64, io, json, time
from pathlib import Path
import cv2, numpy as np, torch, torch.nn.functional as F
from model import HybridNet, knn_adj, K

RES, CROP_THR, MILD = 384, 10, 1
MEAN = np.array([0.485, 0.456, 0.406], np.float32); STD = np.array([0.229, 0.224, 0.225], np.float32)
GRID = 24            # token graf: 24 x 24 = 576 node pada masukan 384 px
OPERATING = json.loads((Path(__file__).parent / "operating_points.json").read_text(encoding="utf-8"))


def crop_pad(img):
    """Identik pelatihan: buang tepi hitam, lalu pad ke persegi."""
    g = cv2.cvtColor(img, cv2.COLOR_RGB2GRAY); m = g > CROP_THR
    crop = img if m.sum() < 0.02 * m.size else img[np.where(m)[0].min():np.where(m)[0].max() + 1, np.where(m)[1].min():np.where(m)[1].max() + 1]
    h, w = crop.shape[:2]; s = max(h, w); out = np.zeros((s, s, 3), np.uint8)
    out[(s - h) // 2:(s - h) // 2 + h, (s - w) // 2:(s - w) // 2 + w] = crop
    return out


def preprocess(data: bytes):
    arr = cv2.imdecode(np.frombuffer(data, np.uint8), cv2.IMREAD_COLOR)
    if arr is None: raise ValueError("Berkas bukan gambar yang dapat dibaca.")
    rgb = arr[..., ::-1].copy(); h0, w0 = rgb.shape[:2]
    fg = float((cv2.cvtColor(rgb, cv2.COLOR_RGB2GRAY) > CROP_THR).mean())
    im = cv2.resize(crop_pad(rgb), (768, 768), interpolation=cv2.INTER_AREA); im = cv2.resize(im, (RES, RES), interpolation=cv2.INTER_AREA)
    x = (im.astype(np.float32) / 255 - MEAN) / STD
    return im, torch.from_numpy(x.transpose(2, 0, 1)).unsqueeze(0), dict(width=w0, height=h0, foreground_fraction=fg)


def _png_uri(rgba):
    ok, buf = cv2.imencode(".png", cv2.cvtColor(rgba, cv2.COLOR_RGBA2BGRA)); assert ok
    return "data:image/png;base64," + base64.b64encode(buf.tobytes()).decode()


def _jpg_uri(rgb, q=92):
    ok, buf = cv2.imencode(".jpg", rgb[..., ::-1], [cv2.IMWRITE_JPEG_QUALITY, q]); assert ok
    return "data:image/jpeg;base64," + base64.b64encode(buf.tobytes()).decode()


# palet sama dengan legenda UI: biru #0077B6 -> cyan #00B4D8 -> amber #F59E0B
_STOPS = np.array([[0, 119, 182], [0, 180, 216], [245, 158, 11]], np.float32)
def _heat_rgba(m, retina):
    """m: peta 2D (sembarang resolusi) -> RGBA RES x RES; alpha mengikuti intensitas, hanya di area retina."""
    m = cv2.resize(m.astype(np.float32), (RES, RES), interpolation=cv2.INTER_CUBIC); m = np.clip(m, 0, None)
    m = (m - m.min()) / (m.max() - m.min() + 1e-8)
    t = m * 2; i = np.clip(t.astype(int), 0, 1); f = (t - i)[..., None]
    rgb = (_STOPS[i] * (1 - f) + _STOPS[i + 1] * f).astype(np.uint8)
    a = (np.clip((m - 0.15) / 0.85, 0, 1) ** 0.8 * 215 * retina).astype(np.uint8)
    return np.dstack([rgb, a])


class Predictor:
    def __init__(self, ckpt: str, device: str = "cpu"):
        self.device = torch.device(device)
        self.model = HybridNet(mtl=True); sd = torch.load(ckpt, map_location="cpu", weights_only=False)
        self.model.load_state_dict(sd, strict=True); self.model.to(self.device).eval()   # strict: kunci harus cocok persis
        self.ckpt = Path(ckpt).name; self.n_params = sum(p.numel() for p in self.model.parameters())

    @torch.no_grad()
    def _predict_tta(self, x):
        """Identik `predict(..., tta=True)` di notebook: rata-rata softmax dan sigmoid atas [x, flip(3), flip(2)]."""
        ps, pbs = [], []
        for v in (x, x.flip(3), x.flip(2)):
            lg, bl = self.model(v); ps.append(F.softmax(lg.float(), 1)); pbs.append(torch.sigmoid(bl.float()))
        return torch.stack(ps).mean(0)[0].cpu().numpy(), float(torch.stack(pbs).mean(0)[0])

    def _explain(self, x, target):
        """Forward yang menyimpan F5, keluaran MS-CLA, adjacency kNN, dan keluaran GCN. Logit sama dengan model(x)."""
        m = self.model; x = x.clone().requires_grad_(True); fs, h = [], x
        for b in m.vgg.blocks(): h = b(h); fs.append(h)
        f3, f4, f5 = fs[2:]; f5.retain_grad()
        gap = m.vgg.drop(f5.mean((2, 3))); out = m.vgg.fc(gap)
        zm = m.mscla([f3, f4, f5]); z = F.avg_pool2d(zm, 2).flatten(2).transpose(1, 2).float(); Am = knn_adj(z, m.k); zg = z
        for l in m.gcn: zg = l(zg, Am)
        gp = m.gdrop(torch.cat([zg.mean(1), zg.amax(1)], 1)); lg = out.float() + m.gfc(gp)
        c = int(lg.argmax(1)) if target is None else int(target)
        m.zero_grad(set_to_none=True); lg[0, c].backward()
        w = f5.grad.mean((2, 3), keepdim=True); cam = F.relu((w * f5).sum(1))[0].detach().cpu().numpy()
        return dict(cam=cam, cam_class=c, zm=F.avg_pool2d(zm, 2)[0].detach().cpu().numpy(), zg=zg[0].detach().cpu().numpy(), Am=Am[0].detach().cpu().numpy(), logits=lg.detach())

    def _graph(self, zg, Am, retina_grid, n_nodes=14, min_dist=3):
        mag = np.linalg.norm(zg, axis=1); mag = (mag - mag.min()) / (mag.max() - mag.min() + 1e-8); mag = mag * retina_grid.reshape(-1)
        order, chosen = np.argsort(-mag), []
        for i in order:
            if mag[i] <= 0: break
            r, c = divmod(int(i), GRID)
            if all(max(abs(r - divmod(j, GRID)[0]), abs(c - divmod(j, GRID)[1])) >= min_dist for j in chosen): chosen.append(int(i))
            if len(chosen) >= n_nodes: break
        nodes = [dict(id=f"n{i}", x=round((i % GRID + .5) / GRID * 100, 2), y=round((i // GRID + .5) / GRID * 100, 2), weight=round(float(mag[i]), 3),
                      labelEn=f"Graph node r{i // GRID}·c{i % GRID}", labelId=f"Node graf b{i // GRID}·k{i % GRID}", kind="landmark") for i in chosen]
        edges, vals = [], []
        for a in range(len(chosen)):
            for b in range(a + 1, len(chosen)):
                v = float(Am[chosen[a], chosen[b]])
                if v > 0: edges.append((chosen[a], chosen[b], v)); vals.append(v)
        mx = max(vals) if vals else 1.0
        return nodes, [dict(**{"from": f"n{a}", "to": f"n{b}"}, strength=round(v / mx, 3)) for a, b, v in edges]

    def analyze(self, data: bytes):
        t0 = time.time(); im, x, info = preprocess(data); x = x.to(self.device); warnings = []
        if min(info["width"], info["height"]) < 256: warnings.append("low_resolution")
        if info["foreground_fraction"] < 0.15: warnings.append("no_clear_retina")
        P5, pb = self._predict_tta(x); score = (float(P5[MILD]) + pb) / 2            # definisi skor Mild penelitian (tahap C)
        grade = int(P5.argmax()); ex = self._explain(x, None)
        gray = cv2.cvtColor(im, cv2.COLOR_RGB2GRAY); ret_full = (cv2.erode((gray > CROP_THR).astype(np.uint8), np.ones((9, 9), np.uint8)) > 0).astype(np.float32); ret_full = cv2.GaussianBlur(ret_full, (0, 0), 4)
        ret_grid = (cv2.resize(ret_full, (GRID, GRID), interpolation=cv2.INTER_AREA) > 0.5).astype(np.float32)
        cam = _heat_rgba(ex["cam"], ret_full)
        mscla = cv2.GaussianBlur(np.linalg.norm(ex["zm"], axis=0), (0, 0), 0.8); mscla = _heat_rgba(mscla, ret_full)
        nodes, edges = self._graph(ex["zg"], ex["Am"], ret_grid)
        ops = {}
        for key, op in OPERATING["operating_points"].items():
            flag = (grade == MILD) if op["tau"] is None else bool(score >= op["tau"] or grade == MILD)
            ops[key] = dict(mildFlag=bool(flag), **{k: op[k] for k in ("label_en", "label_id", "tau", "nested_recall_mild", "nested_precision_mild", "nested_accuracy", "note_en", "note_id")})
        return dict(
            probabilities=[round(float(p), 5) for p in P5], predictedGrade=grade, mildScore=round(score, 5), pBin=round(pb, 5),
            operatingPoints=ops, defaultOperatingPoint=OPERATING["default"], camClass=ex["cam_class"],
            images=dict(preprocessed=_jpg_uri(im), gradcam=_png_uri(cam), mscla=_png_uri(mscla)), graph=dict(nodes=nodes, edges=edges, totalNodes=GRID * GRID),
            image=info, warnings=warnings, model=dict(name="VGG19 + MS-CLA + kNN-8 GCN + MTL (tahap C)", checkpoint=self.ckpt, parameters=self.n_params,
            provenance=OPERATING["provenance"]), latencyMs=int((time.time() - t0) * 1000))
