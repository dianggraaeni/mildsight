# MildSight

Antarmuka web untuk penelitian *Optimalisasi Deteksi Mild Diabetic Retinopathy Menggunakan Pendekatan Hybrid CNN-GNN dengan Multitask Learning* (ITS).
Front-end React + Vite; inferensi model sungguhan lewat backend FastAPI (`backend/`).

## Menjalankan (demo lokal)
1. Backend: lihat [`backend/README.md`](backend/README.md) (butuh bobot `C_f0.pt` sampai `C_f4.pt` di `backend/weights/`, minimal satu berkas).
2. Front-end:
   ```bash
   npm install
   npm run dev      # http://localhost:3000, /api diproksikan ke 127.0.0.1:8000
   ```

Prototipe riset, bukan alat diagnosis. Lihat bagian keterbatasan di `backend/README.md`.
