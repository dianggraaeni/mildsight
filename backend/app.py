"""API lokal MildSight (demo penelitian). Jalankan:  uvicorn app:app --port 8000
Bobot: backend/weights/C_f*.pt (ansambel 5 fold; semua yang ditemukan dipakai) atau env MILDSIGHT_CKPT
(satu path, atau beberapa path dipisah ';'). Gambar diproses di memori dan tidak disimpan."""
import os
from pathlib import Path
from fastapi import FastAPI, File, HTTPException, Query, UploadFile
from fastapi.middleware.cors import CORSMiddleware
import torch

WEIGHTS_DIR = Path(__file__).parent / "weights"
MAX_BYTES = 10 * 1024 * 1024
torch.set_num_threads(int(os.environ.get("MILDSIGHT_THREADS", max(1, (os.cpu_count() or 2) // 2))))
app = FastAPI(title="MildSight API", version="0.2.0")
_origins = [
    o.strip()
    for o in os.environ.get("MILDSIGHT_ORIGINS", "http://localhost:3000,http://127.0.0.1:3000").split(",")
    if o.strip()
]
app.add_middleware(
    CORSMiddleware,
    allow_origins=_origins,
    allow_origin_regex=r"https://.*\.vercel\.app",
    allow_methods=["*"],
    allow_headers=["*"],
)
_predictor = None


def find_checkpoints():
    env = os.environ.get("MILDSIGHT_CKPT")
    if env:
        return [Path(p) for p in env.split(";") if p.strip() and Path(p.strip()).exists()]
    return sorted(WEIGHTS_DIR.glob("C_f*.pt"))


def predictor():
    global _predictor
    if _predictor is None:
        ckpts = find_checkpoints()
        if not ckpts: raise HTTPException(503, f"Bobot tidak ditemukan. Letakkan C_f0.pt sampai C_f4.pt di {WEIGHTS_DIR} atau set MILDSIGHT_CKPT.")
        from inference import Predictor
        _predictor = Predictor(ckpts, device="cuda" if torch.cuda.is_available() else "cpu")
    return _predictor


@app.get("/api/health")
def health():
    ckpts = find_checkpoints()
    return {"status": "ok", "checkpoint_found": bool(ckpts), "checkpoints": [c.name for c in ckpts],
            "ensemble_size": len(ckpts), "model_loaded": _predictor is not None}


@app.post("/api/predict")
async def predict(file: UploadFile = File(...), fast: bool = Query(False, description="true = satu model saja (lebih cepat)")):
    data = await file.read()
    if len(data) > MAX_BYTES: raise HTTPException(413, "Berkas melebihi 10 MB.")
    ct = (file.content_type or "").lower()
    fname = (file.filename or "").lower()
    if not (ct.startswith("image/") or fname.endswith((".jpg", ".jpeg", ".png", ".tif", ".tiff"))):
        raise HTTPException(415, "Hanya berkas gambar (JPG/PNG/TIFF).")
    try: return predictor().analyze(data, fast=fast)
    except ValueError as e: raise HTTPException(400, str(e))
