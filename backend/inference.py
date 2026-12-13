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


def _is_retinal_fundus(rgb: np.ndarray) -> bool:
    """Validasi awal apakah gambar adalah foto fundus retina berwarna.
    Menolak palet warna, tangkapan layar, dokumen, logo, atau foto non-mata."""
    h, w = rgb.shape[:2]
    if min(h, w) < 64:
        return False
    # Perkecil dulu agar pemeriksaan cepat dan seragam
    scale = min(1.0, 384.0 / max(h, w))
    small = cv2.resize(rgb, (max(1, int(w * scale)), max(1, int(h * scale))), interpolation=cv2.INTER_AREA)
    gray = cv2.cvtColor(small, cv2.COLOR_RGB2GRAY)
    fg = gray > CROP_THR
    fg_frac = float(fg.mean())
    if fg_frac < 0.15:
        return False

    pix = small[fg].astype(np.float32)
    r, g, b = pix[:, 0], pix[:, 1], pix[:, 2]
    r_mean, g_mean, b_mean = float(r.mean()), float(g.mean()), float(b.mean())

    # Foto fundus berwarna didominasi spektrum hangat kemerahan/oranye (R > G > B)
    if r_mean < 45.0 or r_mean <= g_mean * 1.05 or r_mean <= b_mean * 1.35:
        return False

    warm_ratio = float(((r > b + 18.0) & (r >= g - 5.0) & (r > 35.0)).mean())
    blue_dom_ratio = float((b > r + 10.0).mean())
    white_ratio = float(((r > 230.0) & (g > 230.0) & (b > 230.0)).mean())
    if warm_ratio < 0.55 or blue_dom_ratio > 0.10 or white_ratio > 0.25:
        return False

    # Tolak grafis datar / palet warna / diagram tanpa tekstur organik
    gx = cv2.Sobel(gray, cv2.CV_32F, 1, 0, ksize=3)
    gy = cv2.Sobel(gray, cv2.CV_32F, 0, 1, ksize=3)
    flat_ratio = float((np.hypot(gx, gy)[fg] < 2.0).mean())
    if flat_ratio > 0.45:
        return False

    # Jika tidak ada tepi gelap khas lensa fundus di sudut, syarat warna & tekstur lebih ketat
    sh, sw = gray.shape
    c = max(4, min(sh, sw) // 10)
    corners = np.concatenate([
        gray[:c, :c].ravel(), gray[:c, -c:].ravel(),
        gray[-c:, :c].ravel(), gray[-c:, -c:].ravel(),
    ])
    has_dark_corners = float((corners < 35).mean()) >= 0.40
    if not has_dark_corners and (warm_ratio < 0.78 or blue_dom_ratio > 0.04 or flat_ratio > 0.25):
        return False

    return True


def _decode_rgb(data: bytes) -> np.ndarray:
    arr = cv2.imdecode(np.frombuffer(data, np.uint8), cv2.IMREAD_COLOR)
    if arr is not None:
        return arr[..., ::-1].copy()
    try:
        from PIL import Image
        im = Image.open(io.BytesIO(data)).convert("RGB")
        return np.array(im, dtype=np.uint8)
    except Exception:
        raise ValueError("Berkas bukan gambar yang dapat dibaca.")


def preprocess(data: bytes):
    rgb = _decode_rgb(data); h0, w0 = rgb.shape[:2]
    if not _is_retinal_fundus(rgb):
        raise ValueError("NOT_RETINAL_IMAGE")
    fg = float((cv2.cvtColor(rgb, cv2.COLOR_RGB2GRAY) > CROP_THR).mean())
    im = cv2.resize(crop_pad(rgb), (768, 768), interpolation=cv2.INTER_AREA); im = cv2.resize(im, (RES, RES), interpolation=cv2.INTER_AREA)
    x = (im.astype(np.float32) / 255 - MEAN) / STD
    return rgb, im, torch.from_numpy(x.transpose(2, 0, 1)).unsqueeze(0), dict(width=w0, height=h0, foreground_fraction=fg)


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


def _blend(im, rgba):
    """Tempel peta panas RGBA di atas citra (RGB uint8) menjadi satu gambar utuh."""
    a = rgba[..., 3:4].astype(np.float32) / 255.0
    return (im.astype(np.float32) * (1 - a) + rgba[..., :3].astype(np.float32) * a).clip(0, 255).astype(np.uint8)


def _graph_render(im, nodes, edges, size=768):
    """Gambar graf asli (node dan sisi kNN terpilih) di atas citra yang digelapkan, di sisi server."""
    base = cv2.resize(im, (size, size), interpolation=cv2.INTER_CUBIC)
    base = (base.astype(np.float32) * 0.5).astype(np.uint8)
    pos = {n["id"]: (int(n["x"] / 100 * size), int(n["y"] / 100 * size)) for n in nodes}
    for e in edges:
        a, b = pos.get(e["from"]), pos.get(e["to"])
        if a is None or b is None: continue
        cv2.line(base, a, b, (144, 224, 239), max(1, int(round(1 + 2.5 * e["strength"]))), cv2.LINE_AA)
    for n in nodes:
        r = int(8 + 10 * n["weight"]); c = pos[n["id"]]
        cv2.circle(base, c, r + 4, (0, 180, 216), -1, cv2.LINE_AA)
        cv2.circle(base, c, r, (245, 158, 11) if n["weight"] >= 0.75 else (202, 240, 248), -1, cv2.LINE_AA)
        cv2.circle(base, c, r, (255, 255, 255), 2, cv2.LINE_AA)
    return base


class Predictor:
    """Ansambel bobot tahap C (C_f0..C_f4). Semua bobot yang ditemukan dipakai; satu bobot pun tetap berfungsi.
    Probabilitas = rata-rata softmax/sigmoid antar anggota (masing-masing dengan TTA). Grad-CAM, MS-CLA, dan graf
    dihitung sekali dari anggota pertama agar waktu respons tetap wajar."""

    def __init__(self, ckpts, device: str = "cpu"):
        if isinstance(ckpts, (str, Path)): ckpts = [ckpts]
        ckpts = [Path(c) for c in ckpts]
        if not ckpts: raise ValueError("Tidak ada bobot model yang ditemukan.")
        self.device = torch.device(device); self.models = []
        for c in ckpts:
            m = HybridNet(mtl=True); sd = torch.load(str(c), map_location="cpu", weights_only=False)
            m.load_state_dict(sd, strict=True); m.to(self.device).eval()   # strict: kunci harus cocok persis
            self.models.append(m)
        self.model = self.models[0]
        self.ckpts = [c.name for c in ckpts]; self.ckpt = ", ".join(self.ckpts)
        self.n_params = sum(p.numel() for p in self.model.parameters())

    @torch.no_grad()
    def _predict_tta(self, x, fast: bool = False):
        """Per anggota identik `predict(..., tta=True)` di notebook (rata-rata atas [x, flip(3), flip(2)]),
        lalu dirata-rata antar anggota ansambel. fast=True hanya memakai anggota pertama."""
        members = self.models[:1] if fast else self.models
        ps, pbs = [], []
        for m in members:
            for v in (x, x.flip(3), x.flip(2)):
                lg, bl = m(v); ps.append(F.softmax(lg.float(), 1)); pbs.append(torch.sigmoid(bl.float()))
        return torch.stack(ps).mean(0)[0].cpu().numpy(), float(torch.stack(pbs).mean(0)[0])

    def _explain(self, x, target):
        """Forward yang menyimpan F5, keluaran MS-CLA, adjacency kNN, dan keluaran GCN. Logit sama dengan model(x)."""
        m = self.model; x = x.clone().requires_grad_(True); fs, h = [], x
        t_cnn0 = time.perf_counter()
        for b in m.vgg.blocks(): h = b(h); fs.append(h)
        f3, f4, f5 = fs[2:]; f5.retain_grad()
        gap = m.vgg.drop(f5.mean((2, 3))); out = m.vgg.fc(gap)
        t_cnn = (time.perf_counter() - t_cnn0) * 1000.0

        t_gb0 = time.perf_counter()
        zm = m.mscla([f3, f4, f5]); z = F.avg_pool2d(zm, 2).flatten(2).transpose(1, 2).float(); Am = knn_adj(z, m.k); zg = z
        t_gb = (time.perf_counter() - t_gb0) * 1000.0

        t_gnn0 = time.perf_counter()
        for l in m.gcn: zg = l(zg, Am)
        gp = m.gdrop(torch.cat([zg.mean(1), zg.amax(1)], 1)); lg = out.float() + m.gfc(gp)
        t_gnn = (time.perf_counter() - t_gnn0) * 1000.0

        t_cam0 = time.perf_counter()
        c = int(lg.argmax(1)) if target is None else int(target)
        m.zero_grad(set_to_none=True); lg[0, c].backward()
        w = f5.grad.mean((2, 3), keepdim=True); cam = F.relu((w * f5).sum(1))[0].detach().cpu().numpy()
        t_cam = (time.perf_counter() - t_cam0) * 1000.0

        return dict(
            cam=cam, cam_class=c, zm=F.avg_pool2d(zm, 2)[0].detach().cpu().numpy(),
            zg=zg[0].detach().cpu().numpy(), Am=Am[0].detach().cpu().numpy(), logits=lg.detach(),
            timings=dict(cnnFeaturesMs=round(t_cnn, 2), graphBuildingMs=round(t_gb, 2), gnnForwardMs=round(t_gnn, 2), gradcamMs=round(t_cam, 2)),
        )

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

    def analyze(self, data: bytes, fast: bool = False):
        t0 = time.perf_counter()
        t_pre0 = time.perf_counter()
        rgb_orig, im, x, info = preprocess(data); x = x.to(self.device); warnings = []
        t_pre = (time.perf_counter() - t_pre0) * 1000.0
        if min(info["width"], info["height"]) < 256: warnings.append("low_resolution")
        if info["foreground_fraction"] < 0.15: warnings.append("no_clear_retina")
        P5, pb = self._predict_tta(x, fast=fast); score = (float(P5[MILD]) + pb) / 2            # definisi skor Mild penelitian (tahap C)
        grade = int(P5.argmax()); ex = self._explain(x, None)

        t_vis0 = time.perf_counter()
        gray = cv2.cvtColor(im, cv2.COLOR_RGB2GRAY); ret_full = (cv2.erode((gray > CROP_THR).astype(np.uint8), np.ones((9, 9), np.uint8)) > 0).astype(np.float32); ret_full = cv2.GaussianBlur(ret_full, (0, 0), 4)
        ret_grid = (cv2.resize(ret_full, (GRID, GRID), interpolation=cv2.INTER_AREA) > 0.5).astype(np.float32)
        cam = _heat_rgba(ex["cam"], ret_full)
        mscla = cv2.GaussianBlur(np.linalg.norm(ex["zm"], axis=0), (0, 0), 0.8); mscla = _heat_rgba(mscla, ret_full)
        nodes, edges = self._graph(ex["zg"], ex["Am"], ret_grid)
        oh, ow = rgb_orig.shape[:2]
        if max(oh, ow) > 1024:
            sc = 1024.0 / max(oh, ow)
            orig_vis = cv2.resize(rgb_orig, (max(1, int(ow * sc)), max(1, int(oh * sc))), interpolation=cv2.INTER_AREA)
        else:
            orig_vis = rgb_orig
        imgs = dict(
            original=_jpg_uri(orig_vis, q=92),
            preprocessed=_jpg_uri(im), gradcam=_png_uri(cam), mscla=_png_uri(mscla),
            gradcamBlend=_jpg_uri(_blend(im, cam)), msclaBlend=_jpg_uri(_blend(im, mscla)),
            graphRender=_jpg_uri(_graph_render(im, nodes, edges)),
        )
        t_vis = (time.perf_counter() - t_vis0) * 1000.0
        ops = {}
        for key, op in OPERATING["operating_points"].items():
            flag = (grade == MILD) if op["tau"] is None else bool(score >= op["tau"] or grade == MILD)
            ops[key] = dict(mildFlag=bool(flag), **{k: op[k] for k in ("label_en", "label_id", "tau", "nested_recall_mild", "nested_precision_mild", "nested_accuracy", "note_en", "note_id")})
        total_ms = round((time.perf_counter() - t0) * 1000.0, 2)
        timings = dict(
            preprocessingMs=round(t_pre, 2),
            cnnFeaturesMs=ex["timings"]["cnnFeaturesMs"],
            graphBuildingMs=ex["timings"]["graphBuildingMs"],
            gnnForwardMs=ex["timings"]["gnnForwardMs"],
            gradcamMs=ex["timings"]["gradcamMs"],
            visualizationMs=round(t_vis, 2),
            totalMs=total_ms,
        )
        return dict(
            probabilities=[round(float(p), 5) for p in P5], predictedGrade=grade, mildScore=round(score, 5), pBin=round(pb, 5),
            operatingPoints=ops, defaultOperatingPoint=OPERATING["default"], camClass=ex["cam_class"],
            images=imgs, graph=dict(nodes=nodes, edges=edges, totalNodes=GRID * GRID),
            image=info, warnings=warnings, model=dict(name="VGG19 + MS-CLA + kNN-8 GCN + MTL (tahap C)", checkpoint=self.ckpt, parameters=self.n_params,
            ensembleSize=1 if fast else len(self.models), checkpoints=self.ckpts[:1] if fast else self.ckpts,
            provenance=OPERATING["provenance"]), latencyMs=int(total_ms), timings=timings)
