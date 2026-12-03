# 📊 Data Science — Sistem Manajemen Guru Privat (Capstone A26-CS295)

Direktori ini berisi seluruh artefak tim **Data Science** (Dyah Nayla Amalia Putri & Salsabila Yufli Ramadhani) untuk proyek **Digitalisasi Administrasi dan Monitoring Keuangan Bimbingan Belajar Guru Privat** (Tim **A26-CS295**).

---

## ⚠️ Sumber Data & Keterbatasan (Wajib Dibaca)

1. **Komposisi Data (Semi-Riil + Sintetis/Dummy):**
   - **Data Riil (Sebagian):** Daftar **8 tutor beserta wilayah desa tugasnya**, aturan **price list resmi**, serta **85 nama panggilan & jadwal mingguan Miss Nellam (`T001`)** berasal dari wawancara founder UMKM Guru Privat (Mbak Nellam).
   - **Data Sintetis (Dummy):** Nama lengkap siswa (dianonimkan/samaran demi privasi), alamat siswa bervariasi (*dirty data*), 70 siswa tambahan untuk `T002–T008` (masing-masing 10 siswa), serta riwayat `sesi` dan `pembayaran` periode **September–November 2026** merupakan data sintetis buatan tim Data Science.
2. **Keterbatasan Data:**
   - Data historis bulan **November 2026** hanya tercatat hingga **27 November 2026** (belum genap 1 bulan penuh).
   - Hasil analisis ditujukan untuk pengujian sistem, validasi dashboard, dan pengembangan model MVP—bukan laporan keuangan resmi operasional UMKM.

---

## 📂 Struktur Folder

```text
data-science/
├── README.md                     # Dokumentasi utama Data Science
├── DATA_DICTIONARY.md            # Kamus data lengkap 9 dataset + panduan tim FS & AE
├── requirements.txt              # Dependensi Python
├── data/
│   ├── raw/                      # 7 file CSV mentah (dirty data, delimiter ';')
│   └── cleaned/                  # 9 file CSV bersih + train/test split Smart Fee Estimator
├── models/                       # Artefak model ML hasil ekspor notebook modeling (.joblib & metadata)
├── notebooks/
│   ├── 01_data_wrangling.ipynb   # Proses Gathering, Assessing, Cleaning, & Deteksi Anomali
│   ├── 02_eda.ipynb              # Exploratory Data Analysis (6 pertanyaan bisnis + visualisasi)
│   └── 3_data_prep_and_modeling.ipynb # Data Prep Anti-Leakage, Feature Engineering & Modeling Smart Fee
└── scripts/
    ├── verify_data.py            # Verifikasi kualitas & distribusi dataset mentah
    └── wrangling_pipeline.py     # Pipeline pembersihan data versi script Python
```

---

## 🧹 Ringkasan Proses Data Wrangling (`01_data_wrangling.ipynb`)

Temuan kualitas data (*dirty data*) pada `data/raw/` yang berhasil dibersihkan:
- **Delimiter & Format Excel:** Membaca file CSV delimiter `;` dan memperbaiki **2 nomor HP tutor** yang kehilangan angka `0` di depan (`877...` → `0877-1043-3218`).
- **Standarisasi Profil Siswa:** Merapikan **13 nama** tidak konsisten (ALL CAPS/lowercase), menyeragamkan **65 nilai `status`**, memperbaiki penulisan alamat (`Jl.`, `RT`, `RW`), dan menandai **2 alamat kosong** (`is_alamat_missing = True`).
- **Normalisasi Tanggal & Fitur Waktu:** Mengubah `DD/MM/YYYY` menjadi ISO `YYYY-MM-DD`, serta mengekstrak `tahun_bulan`, `minggu_iso`, dan `slot_waktu` (`Pagi`, `Siang`, `Sore`, `Malam`).
- **Rekonsiliasi Pembayaran & Anomali:** Memisahkan **8 transaksi duplikat** dari `pembayaran_clean.csv`, serta mengidentifikasi **26 kasus selisih tagihan** (13 kurang/belum bayar, 13 lebih bayar) ke `pembayaran_selisih_anomali.csv` untuk fitur `⚠ Peringatan`.

---

## 📈 Ringkasan Hasil EDA (`02_eda.ipynb`)

| Pertanyaan Bisnis | Temuan Utama (Periode 1 Sept – 27 Nov 2026) |
|---|---|
| **1. Tren Pemasukan** | Total pemasukan aktual **Rp 91.650.000** (Sept **Rp 31.365.000**, Okt **Rp 32.285.000** / `+2,9%`, Nov sementara s/d 27 Nov **Rp 28.000.000** / `-13,3%`). |
| **2. Estimasi vs Aktual** | Estimasi sesi Hadir **Rp 91.670.000** vs Aktual **Rp 91.650.000** (selisih netto `-Rp 20.000`), namun di level siswa terdapat **26 kasus selisih** (`13` kurang bayar & `13` lebih bayar) yang saling menutupi di angka total. |
| **3. Volume & Kehadiran** | **4.314 sesi Hadir (92,2%)**, **231 Izin (4,9%)**, **133 Libur (2,8%)**. Rata-rata **331,8 sesi terlaksana/minggu** dan **147,6 murid aktif/minggu**. |
| **4. Hari & Jam Tersibuk** | Hari tersibuk **Jumat (712 sesi Hadir)**, tersepi **Minggu (471 sesi)**. Slot waktu terpadat adalah **Pagi (< 12:00)** dengan **1.631 sesi Hadir**. |
| **5. Tutor & Wilayah** | **Miss Nellam (`T001`)** berkontribusi terbesar (**Rp 32.290.000**, 85 siswa). Namun secara total wilayah, **Area Luar (Rp 48.150.000)** melampaui **Tegalglagah (Rp 43.500.000)** karena tarif area luar lebih tinggi per sesi. |
| **6. Segmen Layanan & Tarif** | Segmen **Mapel – Rumah** terbesar (**Rp 33.775.000** dari 50 siswa). Layanan **Rumah** menyumbang **67,7%** pemasukan; variabel `area`, `jenis_les`, dan `lokasi_les` menjadi fitur utama penentu tarif untuk *Smart Fee Estimator*. |

---

## 🤖 Ringkasan Modeling Smart Fee Estimator (`3_data_prep_and_modeling.ipynb`)

- **Anti Data Leakage:** Split `80%` Train / `20%` Test dengan stratifikasi `area + jenis_les` dilakukan **sebelum** encoding dan scaling.
- **Perbandingan Model:** Membandingkan `LinearRegression` vs `RandomForestRegressor` pada skenario Baseline (3 fitur: `jenis_les`, `lokasi_les`, `area`) dan skenario + Feature Engineering (7 fitur: menambah `desa`, `durasi_mid_menit`, `jumlah_sesi_mingguan`, `is_luar_mapel_rumah`).
- **Output untuk Tim AI Engineer:**
  - Dataset split `data/cleaned/train_smart_fee.csv` & `data/cleaned/test_smart_fee.csv`.
  - Artefak model terbaik `models/smart_fee_estimator.joblib` beserta metadata fitur (`models/smart_fee_metadata.json`).

---

## 🚀 Cara Menjalankan secara Lokal / Colab
1. Install dependensi:
   ```bash
   pip install -r requirements.txt
   ```
2. Untuk panduan kolom & cara integrasi ke database / FastAPI, baca [`DATA_DICTIONARY.md`](./DATA_DICTIONARY.md).
