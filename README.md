# MildSight

Sistem pendukung skrining Retinopati Diabetik (*Diabetic Retinopathy*) berbasis Deep Learning yang dirancang untuk membantu deteksi dini pada tahap ringan (*Mild NPDR*). Proyek ini dikembangkan sebagai implementasi dari penelitian *Optimalisasi Deteksi Mild Diabetic Retinopathy Menggunakan Pendekatan Hybrid CNN-GNN dengan Multitask Learning* di Institut Teknologi Sepuluh Nopember (ITS).

Antarmuka web dibangun menggunakan React, TypeScript, Vite, dan Tailwind CSS, sedangkan proses inferensi dijalankan melalui layanan backend FastAPI dan PyTorch.

## Daftar Isi

- [Fitur Utama](#fitur-utama)
- [Arsitektur Model](#arsitektur-model)
- [Prasyarat](#prasyarat)
- [Instalasi dan Menjalankan Aplikasi](#instalasi-dan-menjalankan-aplikasi)
- [Pengujian Aplikasi](#pengujian-aplikasi)
- [Menghentikan Aplikasi](#menghentikan-aplikasi)
- [Pemecahan Masalah](#pemecahan-masalah)
- [Pengembang](#pengembang)

---

## Fitur Utama

- **Multi-Task Learning (Ansambel 5 Lipatan)**: Mengintegrasikan klasifikasi lima tingkat keparahan (*No DR*, *Mild*, *Moderate*, *Severe*, dan *Proliferative DR*) dengan cabang klasifikasi biner khusus untuk mendeteksi tahap ringan (*Mild* vs *Non-Mild*). Prediksi akhir dihitung dari rata-rata probabilitas lima model (`C_f0.pt` hingga `C_f4.pt`) dengan *Test-Time Augmentation* (TTA).
- **Pengaturan Kepekaan Peringatan**: Menyediakan tiga titik operasi (*Seimbang*, *Peka*, dan *Sangat peka*) untuk menyesuaikan sensitivitas peringatan tahap ringan sesuai kebutuhan skrining.
- **Visualisasi Interpretabilitas Model**: Menampilkan citra asli, hasil pra-pemrosesan (`384 x 384 RGB`), peta aktivasi Grad-CAM, peta perhatian MS-CLA, dan struktur graf kNN-8 yang dirender langsung oleh backend.
- **Validasi Citra Fundus Otomatis**: Memverifikasi karakteristik citra masukan sebelum inferensi guna menolak berkas yang bukan merupakan foto fundus retina berwarna.
- **Pemantauan Waktu Pemrosesan**: Mengukur dan menampilkan durasi eksekusi aktual untuk setiap tahapan pipeline (persiapan foto, ekstraksi fitur CNN, pembentukan graf, inferensi GNN, Grad-CAM, visualisasi, serta total waktu).
- **Ekspor Laporan PDF**: Menghasilkan dokumen ringkasan hasil skrining satu halaman berformat PDF yang memuat citra retina, peta perhatian, distribusi keyakinan per kelas, waktu pemrosesan, dan rekomendasi tindak lanjut.
- **Antarmuka Dwibahasa dan Adaptif**: Mendukung Bahasa Indonesia dan Bahasa Inggris, mode tampilan terang dan gelap, serta tata letak responsif untuk perangkat desktop maupun seluler.

---

## Arsitektur Model

Pipeline inferensi menggunakan arsitektur **VGG19 + MS-CLA + kNN-8 GCN + Head Biner Mild (MTL)** tahap C:

1. **Pra-pemrosesan**: Pemotongan tepi hitam otomatis (*auto-crop*), *padding* persegi, konversi resolusi ke `384 x 384 RGB`, dan normalisasi ImageNet.
2. **Ekstraksi Fitur (VGG19)**: Mengekstraksi peta fitur spasial multi-resolusi (`F3`, `F4`, `F5`).
3. **MS-CLA (*Multi-Scale Cross-Lesion Attention*)**: Memfokuskan pembobotan perhatian pada kandidat lesi mikro seperti mikroaneurisma di sekitar area makula.
4. **kNN-8 GCN (*Graph Convolutional Network*)**: Memodelkan hubungan spasial antar-region fitur (`24 x 24 = 576` node) menggunakan graf ketetanggaan kemiripan kosinus.
5. **Keluaran Ganda**: Menghasilkan distribusi probabilitas lima kelas keparahan serta skor biner indikasi tahap ringan.

Dokumentasi teknis mengenai endpoint API dan konfigurasi backend tersedia pada [`backend/README.md`](backend/README.md).

---

## Prasyarat

Pastikan perangkat lunak berikut telah terpasang pada sistem Anda:

- **Python** versi 3.10 atau lebih baru
- **Node.js** versi 18 atau lebih baru (beserta `npm`)
- **Git**

---

## Instalasi dan Menjalankan Aplikasi

Aplikasi ini terdiri atas dua komponen yang dijalankan secara bersamaan: **Backend** (FastAPI pada port `8000`) dan **Frontend** (Vite pada port `3000`).

### 1. Kloning Repository

```bash
git clone https://github.com/dianggraaeni/mildsight.git
cd mildsight
```

### 2. Penyiapan Bobot Model

Tempatkan berkas bobot model tahap C (`C_f0.pt` hingga `C_f4.pt`, berukuran sekitar 78 MB per berkas) ke dalam direktori `backend/weights/`.

- Apabila kelima berkas tersedia, backend secara otomatis menjalankan inferensi ansambel lima lipatan.
- Backend tetap dapat beroperasi meskipun hanya satu berkas bobot yang tersedia.
- Berkas bobot tidak disertakan dalam repository Git (tercantum pada `.gitignore`) dan dapat diunduh melalui `[ISI TAUTAN RELEASES ATAU DRIVE]`.

Verifikasi keberadaan berkas bobot:

```powershell
# Windows (PowerShell)
Get-ChildItem backend\weights\*.pt
```

```bash
# Linux / macOS
ls -lh backend/weights/*.pt
```

### 3. Menjalankan Backend (Terminal 1)

```bash
cd backend
python -m venv .venv
```

Aktifkan *virtual environment*, pasang dependensi, dan jalankan server:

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

Pastikan layanan berjalan dengan mengakses `http://127.0.0.1:8000/api/health`. Respons normal akan menampilkan `"status": "ok"`, `"checkpoint_found": true`, serta daftar berkas pada `"checkpoints"`.

### 4. Menjalankan Frontend (Terminal 2)

Buka terminal baru pada direktori utama repository (`mildsight/`):

```bash
npm install
npm run dev
```

Aplikasi web dapat diakses melalui `http://localhost:3000`. Seluruh permintaan ke `/api/*` otomatis diteruskan oleh Vite ke server backend di `http://127.0.0.1:8000`.

---

## Pengujian Aplikasi

### Melalui Antarmuka Web

1. Buka `http://localhost:3000` pada peramban.
2. Pilih tombol **Coba sekarang** untuk membuka halaman skrining retina.
3. Unggah citra fundus retina berwarna berformat JPG atau PNG (ukuran maksimal 10 MB), atau pilih salah satu dari tiga citra contoh yang tersedia.
4. Tinjau hasil analisis yang ditampilkan:
   - **Visualisasi Lapisan Citra**: Foto asli, foto pra-pemrosesan, peta aktivasi Grad-CAM, peta perhatian MS-CLA, dan struktur graf kNN-8.
   - **Ringkasan dan Klasifikasi**: Hasil kesimpulan, distribusi keyakinan lima tingkat keparahan, serta indikator peringatan tahap ringan beserta pengaturan kepekaannya.
   - **Waktu Pemrosesan**: Rincian durasi eksekusi per tahap dan total waktu pemrosesan.
   - **Ekspor Laporan**: Pilih **Unduh laporan (PDF)** untuk menyimpan ringkasan hasil skrining.

### Melalui Endpoint API

- `GET /api/health` — Memeriksa status layanan, ketersediaan berkas bobot, daftar checkpoint aktif, dan ukuran ansambel (`ensemble_size`).
- `POST /api/predict` — Menerima berkas citra melalui `multipart/form-data` (field `file`). Tambahkan parameter query `?fast=true` untuk menjalankan inferensi cepat menggunakan satu model saja (`C_f0.pt`).

---

## Menghentikan Aplikasi

Tekan `Ctrl + C` pada masing-masing jendela terminal (Backend dan Frontend) untuk menghentikan layanan.

---

## Pemecahan Masalah

- **Layanan backend tidak terjangkau**: Pastikan server `uvicorn` telah aktif pada port `8000` dan `http://127.0.0.1:8000/api/health` memberikan respons sebelum melakukan analisis pada antarmuka web.
- **Kesalahan bobot tidak ditemukan (HTTP 503)**: Pastikan minimal satu berkas `C_f*.pt` terdapat di dalam `backend/weights/`, atau tetapkan variabel lingkungan `MILDSIGHT_CKPT` menuju lokasi berkas `.pt` (pisahkan beberapa path menggunakan `;`).
- **Konflik port `8000` atau `3000`**: Hentikan proses lain yang sedang menggunakan port terkait, atau jalankan backend pada port alternatif dengan `uvicorn app:app --port <port_baru>` dan sesuaikan konfigurasi proxy `/api` di [`vite.config.ts`](vite.config.ts).
- **Citra masukan ditolak**: Sistem secara otomatis menolak berkas gambar yang tidak memenuhi karakteristik foto fundus retina berwarna. Pastikan citra yang diunggah merupakan foto fundus retina yang jelas dengan resolusi sisi terpendek minimal `256 px`.

---

## Pengembang

**Dian Anggraeni**  
Institut Teknologi Sepuluh Nopember (ITS)  
GitHub: [@dianggraaeni](https://github.com/dianggraaeni)
