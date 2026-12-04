"""API lokal MildSight (demo penelitian). Jalankan:  uvicorn app:app --port 8000
Bobot: backend/weights/C_f0.pt (atau env MILDSIGHT_CKPT). Gambar diproses di memori dan tidak disimpan."""
import os
from pathlib import Path
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
import torch

CKPT = Path(os.environ.get("MILDSIGHT_CKPT", Path(__file__).parent / "weights" / "C_f0.pt"))
MAX_BYTES = 10 * 1024 * 1024
torch.set_num_threads(int(os.environ.get("MILDSIGHT_THREADS", max(1, (os.cpu_count() or 2) // 2))))
app = FastAPI(title="MildSight API", version="0.1.0")
app.add_middleware(CORSMiddleware, allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"], allow_methods=["*"], allow_headers=["*"])
_predictor = None
def predictor():
    global _predictor
    if _predictor is None:
        if not CKPT.exists(): raise HTTPException(503, f"Checkpoint tidak ditemukan: {CKPT}. Letakkan C_f0.pt di backend/weights/ atau set MILDSIGHT_CKPT.")
        from inference import Predictor
        _predictor = Predictor(str(CKPT), device="cuda" if torch.cuda.is_available() else "cpu")
    return _predictor

@app.get("/api/health")
def health():
    return {"status": "ok", "checkpoint_found": CKPT.exists(), "model_loaded": _predictor is not None}

@app.post("/api/predict")
async def predict(file: UploadFile = File(...)):
    data = await file.read()
    if len(data) > MAX_BYTES: raise HTTPException(413, "Berkas melebihi 10 MB.")
    if not (file.content_type or "").startswith("image/"): raise HTTPException(415, "Hanya berkas gambar (JPG/PNG).")
    try: return predictor().analyze(data)
    except ValueError as e: raise HTTPException(400, str(e))
