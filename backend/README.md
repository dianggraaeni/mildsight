# MildSight backend (demo lokal)

API inferensi untuk model tahap C: **VGG19 + MS-CLA + kNN-8 GCN + head biner Mild (MTL)** dengan ansambel 5 lipatan.
Semua keluaran (probabilitas, Grad-CAM, peta MS-CLA, graf) dihitung langsung oleh model; tidak ada angka yang ditulis tetap.

## Menjalankan
```bash
cd backend
python -m venv .venv && source .venv/bin/activate      # Windows: .venv\Scripts\activate
pip install -r requirements.txt
# letakkan bobot di backend/weights/: C_f0.pt sampai C_f4.pt (ansambel 5 lipatan);
# satu bobot saja juga tetap berfungsi. Atau set MILDSIGHT_CKPT=/path/a.pt;/path/b.pt
uvicorn app:app --port 8000
```
Lalu di folder repo: `npm install && npm run dev` (Vite memproksikan `/api` ke `127.0.0.1:8000`) dan buka http://localhost:3000.

- `GET /api/health` : status, daftar `checkpoints`, `ensemble_size`, dan apakah model sudah dimuat (`model_loaded`).
- `POST /api/predict` : multipart `file` (JPG/PNG, maks 10 MB). Mendukung parameter query `?fast=true` untuk inferensi cepat menggunakan model pertama saja. Gambar diproses di memori, tidak disimpan.
- CPU cukup untuk demo (sekitar 5-6 detik per gambar untuk mode cepat atau ~15 detik untuk ansambel 5 model karena TTA 3x per anggota + Grad-CAM); GPU dipakai otomatis bila ada.
