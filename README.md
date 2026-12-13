# MildSight

Sistem pendukung skrining Retinopati Diabetik (Diabetic Retinopathy) berbasis Deep Learning yang dirancang khusus untuk membantu deteksi dini tahap ringan (Mild NPDR). Proyek ini dikembangkan sebagai bagian dari penelitian *Optimalisasi Deteksi Mild Diabetic Retinopathy Menggunakan Pendekatan Hybrid CNN-GNN dengan Multitask Learning* di Institut Teknologi Sepuluh Nopember (ITS).

Antarmuka web dibangun menggunakan React, TypeScript, Vite, dan Tailwind CSS, sedangkan proses inferensi dijalankan secara lokal melalui backend FastAPI dan PyTorch.

## Daftar Isi

- [Fitur Utama](#fitur-utama)
- [Arsitektur Model](#arsitektur-model)
- [Prasyarat](#prasyarat)
- [Instalasi dan Menjalankan Aplikasi](#instalasi-dan-menjalankan-aplikasi)
- [Pengujian Aplikasi](#pengujian-aplikasi)
- [Menghentikan Aplikasi](#menghentikan-aplikasi)
- [Troubleshooting](#troubleshooting)
- [Keterbatasan dan Catatan Klinis](#keterbatasan-dan-catatan-klinis)
- [Pengembang](#pengembang)

---

## Fitur Utama

- **Multi-Task Learning (Ansambel 5 Lipatan)**: Menggabungkan klasifikasi 5 tingkat keparahan (Tanpa Retinopati, Ringan, Sedang, Berat, Lanjut) dengan cabang biner khusus untuk mendeteksi tahap ringan (Mild vs Non-Mild). Prediksi dihitung dari rata-rata 5 model (`C_f0.pt` hingga `C_f4.pt`) dengan Test-Time Augmentation (TTA).
- **Pengaturan Kepekaan Peringatan**: Mendukung tiga titik operasi (*Seimbang*, *Peka*, dan *Sangat peka*) sesuai kebutuhan skrining.
- **Visualisasi Interpretabilitas Asli Model**: Menampilkan foto asli, hasil pra-pemrosesan (`384 x 384 RGB`), peta panas Grad-CAM, peta perhatian MS-CLA, dan struktur graf kNN-8 yang dirender langsung oleh backend.
- **Validasi Citra Fundus Otomatis**: Memeriksa gambar masukan sebelum inferensi untuk menolak berkas yang bukan foto fundus retina berwarna.
- **Pemantauan Waktu Pemrosesan**: Mengukur dan menampilkan durasi eksekusi aktual untuk setiap tahap (persiapan foto, ekstraksi fitur CNN, pembentukan graf, inferensi GNN, Grad-CAM, visualisasi gambar, dan total waktu).
- **Ekspor Laporan PDF**: Menghasilkan ringkasan hasil skrining satu halaman berformat PDF yang memuat foto asli, visualisasi area perhatian, probabilitas per tingkat, waktu pemrosesan, dan langkah tindak lanjut yang disarankan.
- **Antarmuka Ramah Klinisi**: Mendukung dwibahasa (Indonesia dan Inggris), mode tampilan terang dan gelap, serta tata letak responsif untuk desktop maupun perangkat seluler.

---

## Arsitektur Model

Pipeline inferensi backend menggunakan arsitektur **VGG19 + MS-CLA + kNN-8 GCN + Head Biner Mild (MTL)** tahap C:

1. **Pra-pemrosesan**: Pemotongan tepi hitam otomatis (*auto-crop*), *padding* persegi, konversi ke `384 x 384 RGB`, dan normalisasi ImageNet (tanpa CLAHE/LAB, identik dengan pelatihan).
2. **Backbone CNN (VGG19)**: Mengekstraksi peta fitur multi-resolusi (`F3`, `F4`, `F5`).
3. **MS-CLA (Multi-Scale Cross-Lesion Attention)**: Memfokuskan perhatian pada kandidat lesi kecil seperti mikroaneurisma di sekitar makula.
4. **kNN-8 GCN (Graph Convolutional Network)**: Memodelkan keterkaitan spasial antar-node fitur (`24 x 24 = 576` node) menggunakan graf ketetanggaan kosinus.
5. **Keluaran Ganda**: Memprediksi distribusi probabilitas 5 kelas ICDR dan skor biner tahap ringan.

Detail teknis lebih lanjut mengenai endpoint dan parameter backend tersedia di [`backend/README.md`](backend/README.md).

---

## Prasyarat

Pastikan perangkat lunak berikut sudah terpasang di sistem Anda:

- **Python** versi 3.10 atau lebih baru
- **Node.js** versi 18 atau lebih baru (beserta `npm`)
- **Git**

---

## Instalasi dan Menjalankan Aplikasi

Aplikasi terdiri dari dua layanan yang dijalankan bersamaan: **Backend (FastAPI, port `8000`)** dan **Frontend (Vite, port `3000`)**.

### 1. Clone Repository

```bash
git clone https://github.com/dianggraaeni/mildsight.git
cd mildsight
```

### 2. Siapkan Bobot Model

Letakkan berkas bobot model tahap C (`C_f0.pt` sampai `C_f4.pt`, sekitar 78 MB per berkas) ke dalam direktori `backend/weights/`.

- Jika kelima berkas tersedia, backend otomatis menjalankan ansambel 5 lipatan.
- Satu berkas bobot saja tetap dapat berjalan dengan baik.
- Bobot tidak disertakan di dalam repository Git (lihat `.gitignore`) dan dapat diunduh dari `[ISI TAUTAN RELEASES ATAU DRIVE]`.

Verifikasi keberadaan berkas bobot:

```powershell
# Windows (PowerShell)
Get-ChildItem backend\weights\*.pt
```

```bash
# Linux / macOS
ls -lh backend/weights/*.pt
```

### 3. Jalankan Backend (Terminal 1)

```bash
cd backend
python -m venv .venv
```

Aktifkan virtual environment, pasang dependensi, lalu jalankan server:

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

Verifikasi backend aktif dengan membuka `http://127.0.0.1:8000/api/health`. Respons yang diharapkan menampilkan `"status": "ok"`, `"checkpoint_found": true`, serta daftar berkas pada `"checkpoints"`.

### 4. Jalankan Frontend (Terminal 2)

Buka terminal baru pada direktori utama repository (`mildsight/`):

```bash
npm install
npm run dev
```

Frontend akan berjalan di `http://localhost:3000` dan otomatis meneruskan permintaan `/api/*` ke backend di `http://127.0.0.1:8000`.

---

## Pengujian Aplikasi

### Melalui Antarmuka Web

1. Buka `http://localhost:3000` di browser.
2. Klik tombol **Coba sekarang** untuk masuk ke halaman skrining retina.
3. Unggah foto fundus retina berwarna (JPG atau PNG, maksimal 10 MB), atau pilih salah satu dari tiga foto contoh yang tersedia.
4. Tinjau hasil analisis yang ditampilkan:
   - **Lapisan Gambar**: Foto asli, foto pra-pemrosesan, Grad-CAM (area perhatian), MS-CLA (detail halus), dan peta graf kNN-8.
   - **Kesimpulan**: Ringkasan hasil dan kesesuaian antara kedua cabang penilaian.
   - **Tingkat Keparahan & Peringatan Tahap Ringan**: Distribusi keyakinan 5 kelas serta indikator khusus tahap ringan yang dapat disesuaikan kepekaannya.
   - **Waktu Pemrosesan**: Durasi eksekusi aktual per tahap hingga total waktu.
   - **Laporan PDF**: Klik **Unduh laporan (PDF)** untuk menyimpan ringkasan skrining.

### Melalui Endpoint API

- `GET /api/health` — Memeriksa status server, ketersediaan bobot, dan jumlah model dalam ansambel (`ensemble_size`).
- `POST /api/predict` — Menerima `multipart/form-data` dengan field `file`. Tambahkan query `?fast=true` untuk inferensi cepat menggunakan model pertama saja (`C_f0.pt`).

---

## Menghentikan Aplikasi

Tekan `Ctrl + C` pada masing-masing terminal (Backend dan Frontend) untuk menghentikan server.

---

## Troubleshooting

- **Backend tidak dapat dijangkau dari web**: Pastikan terminal backend sudah berjalan di port `8000` dan `http://127.0.0.1:8000/api/health` dapat diakses sebelum memulai analisis di frontend.
- **Pesan bobot tidak ditemukan (HTTP 503)**: Pastikan minimal satu berkas `C_f*.pt` berada di `backend/weights/`, atau atur environment variable `MILDSIGHT_CKPT` ke lokasi berkas `.pt` (pisahkan beberapa path dengan `;`).
- **Port `8000` atau `3000` sudah digunakan**: Hentikan proses lama yang memakai port tersebut, atau jalankan `uvicorn app:app --port <port_baru>` dan sesuaikan target proxy `/api` pada [`vite.config.ts`](vite.config.ts).
- **Foto ditolak oleh sistem**: Sistem secara otomatis menolak gambar yang tidak menyerupai foto fundus retina berwarna (misalnya dokumen, tangkapan layar, atau palet warna). Pastikan gambar yang diunggah adalah foto retina berwarna dengan resolusi minimal `256 px`.

---

## Keterbatasan dan Catatan Klinis

- Prototipe ini ditujukan untuk keperluan riset dan bantuan skrining, **bukan alat diagnosis medis** dan belum melalui validasi klinis. Setiap hasil harus dikonfirmasi oleh dokter spesialis mata.
- Model dilatih menggunakan dataset APTOS 2019; performa dapat menurun pada kamera atau domain citra yang berbeda (seperti DDR, IDRiD, atau Messidor-2).
- Ambang titik operasi (`tau`) pada `operating_points.json` merupakan estimasi out-of-fold dari run pelatihan dan belum dikalibrasi ulang khusus untuk ansambel.

---

## Pengembang

**Dian Anggraeni**  
Institut Teknologi Sepuluh Nopember (ITS)  
GitHub: [@dianggraaeni](https://github.com/dianggraaeni)
