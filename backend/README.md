# MildSight backend (demo lokal)

API inferensi untuk model tahap C: **VGG19 + MS-CLA + kNN-8 GCN + head biner Mild (MTL)**.
Semua keluaran (probabilitas, Grad-CAM, peta MS-CLA, graf) dihitung langsung oleh model; tidak ada angka yang ditulis tetap.

## Menjalankan
```bash
cd backend
python -m venv .venv && source .venv/bin/activate      # Windows: .venv\Scripts\activate
pip install -r requirements.txt
# letakkan bobot di backend/weights/C_f0.pt  (atau: export MILDSIGHT_CKPT=/path/ke/C_f0.pt)
uvicorn app:app --port 8000
```
Lalu di folder repo: `npm install && npm run dev` (Vite memproksikan `/api` ke `127.0.0.1:8000`) dan buka http://localhost:3000.

- `GET /api/health` : status dan apakah checkpoint ditemukan.
- `POST /api/predict` : multipart `file` (JPG/PNG, maks 10 MB). Gambar diproses di memori, tidak disimpan.
- CPU cukup untuk demo (sekitar 5-8 detik per gambar karena TTA 3x + Grad-CAM); GPU dipakai otomatis bila ada.

## Apa yang dihitung
- Preprocessing identik pelatihan: crop tepi hitam, pad persegi, RGB, 384 px, normalisasi ImageNet (tanpa CLAHE/LAB).
- Prediksi memakai TTA (asli, flip horizontal, flip vertikal), seperti notebook.
- Skor Ringan = rata-rata P(Ringan | 5 kelas) dan head biner. Titik operasi di `operating_points.json`:
  argmax, ambang sens85 (tau 0,031), sens90 (tau 0,011). Tau dipilih pada OOF APTOS 5 fold.
- Grad-CAM pada F5 (blok 5 VGG19, grid 12x12) untuk kelas prediksi. Peta MS-CLA = besaran fitur keluaran MS-CLA (24x24).
  Graf = 14 dari 576 node (besaran fitur GCN terbesar), sisi kNN-8 kemiripan kosinus di ruang fitur.
  **Ini penjelasan perilaku model, bukan lokalisasi lesi yang tervalidasi.**

## Keterbatasan (harus ikut disebut saat demo)
- Bobot `C_f0.pt` = tahap C APTOS **fold 0 hasil latih ulang**; checkpoint final 5 fold tidak tersimpan. Hasil resmi tetap dari `oof_final.npz`.
- Angka recall/presisi di antarmuka adalah estimasi bersarang pada OOF APTOS dari model lain, jadi dapat bergeser untuk bobot ini.
- Model hanya dilatih di APTOS. Pada domain lain (DDR, IDRiD, Messidor-2) performa turun jelas (lihat bab lintas domain).
- Bukan alat diagnosis dan belum divalidasi klinis. Softmax belum dikalibrasi.
