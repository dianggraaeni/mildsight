# MildSight Backend API

Layanan API inferensi berbasis FastAPI dan PyTorch untuk model **VGG19 + MS-CLA + kNN-8 GCN + Head Biner Mild (MTL)** tahap C dengan dukungan ansambel 5 lipatan. Seluruh keluaran prediksi, peta aktivasi, dan struktur graf dihitung secara langsung oleh model pada saat permintaan diterima.

## Instalasi dan Menjalankan Server

```bash
cd backend
python -m venv .venv
```

Aktifkan *virtual environment* sesuai sistem operasi, pasang dependensi, lalu jalankan server:

```powershell
# Windows (PowerShell)
.venv\Scripts\activate
pip install -r requirements.txt
uvicorn app:app --port 8000
```

```bash
# Linux / macOS
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app:app --port 8000
```

### Konfigurasi Bobot Model

- Tempatkan berkas bobot `C_f0.pt` hingga `C_f4.pt` ke dalam direktori `backend/weights/`.
- Backend secara otomatis memuat seluruh berkas `C_f*.pt` yang ditemukan untuk membentuk ansambel; apabila hanya satu berkas yang tersedia, inferensi tetap dapat berjalan.
- Sebagai alternatif, lokasi berkas bobot dapat ditentukan melalui variabel lingkungan `MILDSIGHT_CKPT` (untuk beberapa berkas, pisahkan path dengan tanda `;`, misalnya `MILDSIGHT_CKPT=/path/C_f0.pt;/path/C_f1.pt`).

Setelah backend aktif, jalankan antarmuka frontend dari direktori utama repository dengan `npm install && npm run dev`, lalu buka `http://localhost:3000` (Vite meneruskan seluruh permintaan `/api` ke `http://127.0.0.1:8000`).

## Spesifikasi Endpoint

| Endpoint | Metode | Keterangan |
| --- | --- | --- |
| `/api/health` | `GET` | Mengembalikan status layanan, ketersediaan bobot (`checkpoint_found`), daftar berkas aktif (`checkpoints`), jumlah anggota ansambel (`ensemble_size`), dan status pemuatan model (`model_loaded`). |
| `/api/predict` | `POST` | Menerima `multipart/form-data` dengan field `file` (JPG/PNG, maksimal 10 MB). Mendukung parameter query `?fast=true` untuk menjalankan inferensi cepat menggunakan model pertama saja. Seluruh berkas diproses di memori dan tidak disimpan secara permanen. |

## Catatan Kinerja

- Perangkat lunak menggunakan GPU secara otomatis apabila tersedia melalui CUDA, dan tetap dapat dijalankan menggunakan CPU.
- Estimasi waktu pemrosesan pada CPU adalah sekitar 5–6 detik per citra dalam mode cepat (`?fast=true`) atau sekitar 15 detik untuk ansambel penuh 5 model (karena penerapan TTA 3x pada setiap anggota ansambel serta perhitungan Grad-CAM dan graf).

## Deploy: frontend di Vercel, backend lokal lewat ngrok

- Jalankan backend lokal (`uvicorn app:app --port 8000`) lalu ekspos dengan `ngrok http 8000` untuk mendapatkan URL HTTPS publik.
- Di pengaturan Environment Variables Vercel, atur `VITE_API_URL` ke URL ngrok tersebut (lihat `.env.example` di root repo).
- Domain `https://*.vercel.app` (produksi dan preview) otomatis diizinkan oleh CORS backend. Jika menggunakan domain kustom lain, daftarkan melalui environment variable `MILDSIGHT_ORIGINS` (dipisah koma), misalnya `MILDSIGHT_ORIGINS=https://domain-anda.com,http://localhost:3000`.
