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

## Apa yang dihitung
- Preprocessing identik pelatihan: crop tepi hitam, pad persegi, RGB, 384 px, normalisasi ImageNet (tanpa CLAHE/LAB).
- Prediksi memakai TTA (asli, flip horizontal, flip vertikal) seperti notebook; probabilitas 5 kelas dan head biner dirata-ratakan antar model dalam ansambel (atau hanya model pertama jika `?fast=true`).
- Skor Ringan = rata-rata P(Ringan | 5 kelas) dan head biner. Titik operasi di `operating_points.json`:
  argmax, ambang sens85 (tau 0,031), sens90 (tau 0,011). Tau dipilih pada OOF APTOS 5 fold.
- Grad-CAM pada F5 (blok 5 VGG19, grid 12x12) untuk kelas prediksi, peta MS-CLA = besaran fitur keluaran MS-CLA (24x24), dan graf = 14 dari 576 node (besaran fitur GCN terbesar, sisi kNN-8 kemiripan kosinus di ruang fitur) dihitung sekali dari model pertama (`C_f0`).
  **Ini penjelasan perilaku model, bukan lokalisasi lesi yang tervalidasi.**

## Keterbatasan (harus ikut disebut saat demo)
- Bobot = tahap C APTOS hasil latih ulang di Colab (5 lipatan). Hasil resmi di buku tetap dari `oof_final.npz` run Kaggle; angkanya sedikit berbeda dari run Colab. Bobot (sekitar 78 MB per berkas) tidak ikut di repo (lihat `.gitignore`); unduh dari [ISI TAUTAN RELEASES ATAU DRIVE] dan taruh di `backend/weights/`.
- Angka recall/presisi di antarmuka adalah estimasi bersarang pada OOF APTOS dari model lain, jadi dapat bergeser untuk bobot ini. Ambang tau belum dikalibrasi ulang untuk ansambel.
- Model hanya dilatih di APTOS. Pada domain lain (DDR, IDRiD, Messidor-2) performa turun jelas (lihat bab lintas domain).
- Bukan alat diagnosis dan belum divalidasi klinis. Softmax belum dikalibrasi.
