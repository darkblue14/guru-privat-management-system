# 📘 Data Dictionary & Panduan Penggunaan Dataset — Guru Privat (Capstone A26-CS295)

**Tim:** A26-CS295 (Ngekapston-Kapstonin) | **Disusun oleh:** Tim Data Science  
**Folder Output:** `Data Cleaned/` (UTF-8, delimiter `,`)  
**Periode Data Historis:** 1 September 2026 – 27 November 2026  

---

## ⚠️ Label Sumber Data & Keterbatasan (Wajib Dibaca Tim)

Sesuai ketentuan Capstone Asah 2026, seluruh pengguna dataset (`Full-Stack` dan `AI Engineer`) wajib memahami sifat dan keterbatasan dataset ini:

1. **Data Semi-Riil + Sintetis (Dummy):**
   - **Data Riil (Sebagian):** Daftar **8 tutor beserta wilayah tugasnya**, aturan **price list resmi**, dan **85 nama panggilan + jadwal mingguan Miss Nellam (`T001`)** berasal dari wawancara founder UMKM Guru Privat (Mbak Nellam).
   - **Data Sintetis (Dummy):** Nama panjang siswa (dianonimkan/samaran demi privasi), alamat siswa, 70 siswa tambahan untuk `T002–T008` (masing-masing 10 siswa), serta riwayat `sesi` dan `pembayaran` periode **Sept–Nov 2026** merupakan data simulasi realistis buatan tim Data Science karena catatan historis UMKM sebelumnya tercecer/hilang.
2. **Keterbatasan Cakupan:**
   - Data bulan **November 2026** hanya mencakup tanggal **1–27 November 2026** (belum genap satu bulan penuh).
   - Pada beberapa siswa sintetis area `Luar` dengan `lokasi_les = 'Tempat'`, tarif mengikuti rentang wilayah tutornya (`Rp 20.000–Rp 50.000`).
   - Hasil analisis dan model yang dilatih dari dataset ini ditujukan untuk **pengujian dan demonstrasi MVP**, bukan laporan keuangan riil operasional UMKM.

---

## 🔗 Relasi Antar Tabel

```mermaid
erDiagram
    tutor_clean ||--o{ siswa_clean : "membimbing (tutor_id)"
    tutor_clean ||--o{ jadwal_clean : "mengajar (tutor_id)"
    siswa_clean ||--o{ jadwal_clean : "terjadwal (siswa_id)"
    jadwal_clean ||--o{ sesi_clean : "direalisasikan (jadwal_id)"
    siswa_clean ||--o{ sesi_clean : "mengikuti (siswa_id)"
    siswa_clean ||--o{ pembayaran_clean : "membayar (siswa_id)"
    siswa_clean ||--o{ pembayaran_selisih_anomali : "audit tagihan (siswa_id)"
```

---

## 📂 Daftar File di `Data Cleaned/`

| No | Nama File | Jumlah Baris | Fungsi Utama |
|---:|---|---:|---|
| 1 | `tutor_clean.csv` | 8 | Data master tutor dan area tugasnya |
| 2 | `tarif_clean.csv` | 6 | Tabel referensi aturan tarif (*price list*) |
| 3 | `siswa_clean.csv` | 155 | Data master profil siswa & tarif tetapnya |
| 4 | `jadwal_clean.csv` | 390 | Template jadwal les mingguan (Senin–Minggu) |
| 5 | `jadwal_per_tutor_clean.csv` | 390 | View gabungan jadwal lengkap per tutor, hari, dan jam |
| 6 | `daftar_murid_per_tutor.csv` | 155 | Ringkasan daftar murid yang dipegang tiap tutor beserta jadwalnya |
| 7 | `sesi_clean.csv` | 4.678 | Riwayat absensi sesi harian (Sept–Nov 2026) |
| 8 | `pembayaran_clean.csv` | 496 | Riwayat transaksi pembayaran bersih (bebas duplikat) |
| 9 | `pembayaran_selisih_anomali.csv` | 26 | Daftar temuan selisih tagihan (`Kurang/Lebih Bayar`) untuk fitur Peringatan |

---

## 📋 Kamus Data Detail per Tabel

### 1. `tutor_clean.csv` (8 baris)
Menyimpan profil tutor aktif beserta wilayah tugasnya.

| Kolom | Tipe Data | Key | Keterangan | Format / Nilai yang Mungkin | Contoh |
|---|---|---|---|---|---|
| `tutor_id` | String | PK | Kode unik tutor | `T001` – `T008` | `T001` |
| `nama_tutor` | String | - | Nama lengkap tutor (samaran, Title Case) | Teks nama | `Nellam Kavita Murti` |
| `nama_panggilan` | String | - | Nama sapaan tutor untuk tampilan UI | Teks | `Miss Nellam` |
| `wilayah` | String | - | Alamat/wilayah domisili tutor | Teks alamat | `Tegalglagah, Jl. Ahmad Yani RT 009 RW 001` |
| `no_hp` | String | - | Nomor WhatsApp/HP terstandarisasi | `08xx-xxxx-xxxx` | `0877-1043-3218` |
| `status` | String | - | Status keaktifan tutor | `Aktif` / `Nonaktif` | `Aktif` |
| `desa` | String | - | Nama desa tugas tutor (hasil ekstraksi) | `Tegalglagah`, `Slatri`, `Petunjungan`, `Sitanggal`, `Jagalempeni`, `Karangsari` | `Tegalglagah` |
| `area` | String | - | Pengelompokan wilayah untuk penentuan tarif | `Tegalglagah` / `Luar` | `Tegalglagah` |

---

### 2. `tarif_clean.csv` (6 baris)
Tabel referensi statis aturan *price list* bimbingan belajar Guru Privat.

| Kolom | Tipe Data | Key | Keterangan | Format / Nilai yang Mungkin | Contoh |
|---|---|---|---|---|---|
| `tarif_id` | String | PK | Kode unik aturan tarif | `TR001` – `TR006` | `TR001` |
| `jenis_les` | String | - | Program bimbingan belajar | `Calistung` / `Mapel` | `Calistung` |
| `lokasi_les` | String | - | Lokasi pelaksanaan les | `Tempat` / `Rumah` | `Tempat` |
| `area` | String | - | Zona wilayah | `Tegalglagah` / `Luar` | `Tegalglagah` |
| `harga_min` | Integer | - | Batas bawah tarif per sesi (Rupiah) | `15000` – `25000` | `15000` |
| `harga_max` | Integer | - | Batas atas tarif per sesi (Rupiah) | `15000` – `50000` | `15000` |
| `durasi_menit` | String | - | Rentang durasi belajar per sesi | `30-45` / `45-90` | `30-45` |

---

### 3. `siswa_clean.csv` (155 baris)
Menyimpan profil seluruh siswa, paket les yang diambil, tutor pembimbing, serta tarif per sesi yang berlaku.

| Kolom | Tipe Data | Key | Keterangan | Format / Nilai yang Mungkin | Contoh |
|---|---|---|---|---|---|
| `siswa_id` | String | PK | Kode unik siswa (anonimisasi) | `S001` – `S155` | `S001` |
| `nama` | String | - | Nama siswa (hasil standardisasi Title Case) | Nama panjang atau panggilan (2 siswa hanya 1 kata) | `Keysa Sholeh` |
| `nama_panggilan` | String | - | Nama panggilan siswa | Teks | `Keysa` |
| `alamat` | String | - | Alamat terstandarisasi (`Jl.`, `RT`, `RW`) | Teks atau `Alamat Belum Diisi` (2 siswa) | `Jl. Merdeka, RW 002, Tegalglagah` |
| `jenis_les` | String | - | Program les yang diambil | `Calistung` / `Mapel` | `Mapel` |
| `lokasi_les` | String | - | Tempat les dilaksanakan | `Tempat` / `Rumah` | `Tempat` |
| `tutor_id` | String | FK | Referensi tutor pembimbing | `tutor_clean.tutor_id` | `T001` |
| `tarif` | Integer | - | Tarif tetap per sesi siswa (Rupiah) | `15000` – `50000` | `15000` |
| `status` | String | - | Status keaktifan siswa | `Aktif` | `Aktif` |
| `is_nama_lengkap` | Boolean | - | Penanda apakah `nama` terdiri > 1 kata | `True` / `False` | `True` |
| `is_alamat_missing` | Boolean | - | Penanda alamat aslinya kosong di data mentah | `True` / `False` (2 baris `True`) | `False` |
| `desa` | String | - | Desa wilayah siswa (di-mapping dari tutor) | Nama desa | `Tegalglagah` |
| `area` | String | - | Zona wilayah siswa | `Tegalglagah` / `Luar` | `Tegalglagah` |

---

### 4. `jadwal_clean.csv` (390 baris)
Template jadwal les mingguan untuk seluruh tutor. Digunakan oleh aplikasi untuk memunculkan daftar sesi harian pada halaman Absensi.

| Kolom | Tipe Data | Key | Keterangan | Format / Nilai yang Mungkin | Contoh |
|---|---|---|---|---|---|
| `jadwal_id` | String | PK | Kode unik slot jadwal | `J001` – `J390` | `J001` |
| `tutor_id` | String | FK | Tutor yang mengajar pada slot ini | `tutor_clean.tutor_id` | `T001` |
| `siswa_id` | String | FK | Siswa yang dijadwalkan | `siswa_clean.siswa_id` | `S001` |
| `hari` | String | - | Hari les mingguan | `Senin` s/d `Minggu` | `Senin` |
| `jam_mulai` | String | - | Jam mulai les | `HH:MM` (07:00 – 19:45) | `11:30` |
| `tipe_sesi` | String | - | Format pengajaran | `Individual` / `Kelompok` | `Kelompok` |
| `aktif` | Boolean | - | Penanda apakah jadwal masih aktif | `True` / `False` | `True` |
| `slot_waktu` | String | - | Pengelompokan waktu belajar (fitur EDA) | `Pagi` (<12:00), `Siang` (12–14:59), `Sore` (15–17:59), `Malam` (≥18:00) | `Pagi` |

---

### 5. `jadwal_per_tutor_clean.csv` (390 baris) & `daftar_murid_per_tutor.csv` (155 baris)
Kedua file ini adalah **tabel ringkasan (*view*)** siap pakai agar pengelola/aplikasi dapat langsung melihat siapa tutor yang memegang masing-masing murid.

- **`jadwal_per_tutor_clean.csv`**: Berisi gabungan seluruh kolom `jadwal_clean` + `nama_tutor`, `wilayah_tutor`, `nama_panggilan`, `nama_lengkap`, `jenis_les`, `lokasi_les`, `tarif` (diurutkan per tutor → hari Senin–Minggu → jam mulai).
- **`daftar_murid_per_tutor.csv`**: Berisi **1 baris per murid** dengan kolom tambahan:
  - `jumlah_sesi_mingguan` (Integer): Total pertemuan rutin murid per minggu (`1`–`5`).
  - `daftar_jadwal` (String): Ringkasan seluruh jadwal murid, contoh: `Senin (11:30), Kamis (10:30), Jumat (10:00)`.

---

### 6. `sesi_clean.csv` (4.678 baris)
Menyimpan catatan absensi historis dari tanggal `2026-09-01` s/d `2026-11-27`. Sumber utama untuk KPI **Les Terlaksana**, **Murid Aktif/Minggu**, dan **Estimasi Pemasukan**.

| Kolom | Tipe Data | Key | Keterangan | Format / Nilai yang Mungkin | Contoh |
|---|---|---|---|---|---|
| `sesi_id` | String | PK | Kode unik pelaksanaan sesi | `SE0001` – `SE4678` | `SE0001` |
| `jadwal_id` | String | FK | Referensi ke template jadwal | `jadwal_clean.jadwal_id` | `J001` |
| `siswa_id` | String | FK | Siswa yang mengikuti sesi | `siswa_clean.siswa_id` | `S001` |
| `tutor_id` | String | FK | Tutor yang mengajar | `tutor_clean.tutor_id` | `T001` |
| `tanggal` | Date (String) | - | Tanggal pelaksanaan sesi (ISO 8601) | `YYYY-MM-DD` | `2026-09-14` |
| `status` | String | - | Status kehadiran siswa pada sesi tersebut | `Hadir` (92,2%), `Izin` (4,9%), `Libur` (2,8%) | `Hadir` |
| `tarif_dipakai` | Integer | - | Snapshot tarif sesi saat dilaksanakan (Rupiah) | `15000` – `50000` | `15000` |
| `catatan` | String | - | Catatan kehadiran/alasan izin | Teks atau kosong | `Izin sakit` |
| `tahun_bulan` | String | - | Periode bulan untuk agregasi dashboard | `YYYY-MM` (`2026-09`, `2026-10`, `2026-11`) | `2026-09` |
| `minggu_iso` | Integer | - | Nomor minggu ISO dalam tahun 2026 | `36` – `48` | `38` |

---

### 7. `pembayaran_clean.csv` (496 baris)
Menyimpan riwayat transaksi pembayaran yang **sudah dibersihkan dari 8 transaksi duplikat** (`8` duplikat ditemukan pada data mentah). Sumber utama untuk KPI **Pemasukan Aktual**.

| Kolom | Tipe Data | Key | Keterangan | Format / Nilai yang Mungkin | Contoh |
|---|---|---|---|---|---|
| `bayar_id` | String | PK | Kode unik transaksi pembayaran | `B001` – `B504` | `B001` |
| `siswa_id` | String | FK | Siswa yang melakukan pembayaran | `siswa_clean.siswa_id` | `S001` |
| `periode` | String | - | Skema pencatatan pembayaran | `Bulanan` / `Harian` | `Bulanan` |
| `nominal` | Integer | - | Jumlah uang yang dibayarkan (Rupiah) | Angka bulat > 0 | `150000` |
| `tanggal_bayar` | Date (String) | - | Tanggal pembayaran dicatat (ISO 8601) | `YYYY-MM-DD` | `2026-09-27` |
| `metode` | String | - | Nilai asli metode bayar (raw) | `Cash`, `OVO`, `BCA`, `transfer`, dll. | `OVO` |
| `dicatat_oleh` | String | - | ID tutor/admin yang mencatat transaksi | `T001` – `T008` | `T001` |
| `catatan` | String | - | Keterangan pembayaran | Teks (mis. `lunas`, `cicilan`, `belum full`) | `bayar bulan ini` |
| `tahun_bulan` | String | - | Periode bulan pembayaran | `YYYY-MM` | `2026-09` |
| `metode_kategori` | String | - | Kategori utama metode pembayaran (bersih) | `Cash` / `Transfer` | `Transfer` |
| `channel_bayar` | String | - | Channel pembayaran terstandarisasi | `Cash`, `Transfer Bank`, `BCA`, `BRI`, `Dana`, `OVO`, `Gopay` | `OVO` |

---

### 8. `pembayaran_selisih_anomali.csv` (26 baris)
Hasil rekonsiliasi antara estimasi tagihan (`sesi` `Hadir`) dan pembayaran aktual per siswa per bulan.

| Kolom | Tipe Data | Key | Keterangan | Format / Nilai yang Mungkin | Contoh |
|---|---|---|---|---|---|
| `siswa_id` | String | FK | Kode siswa yang memiliki selisih | `siswa_clean.siswa_id` | `S063` |
| `tahun_bulan` | String | - | Bulan terjadinya selisih | `YYYY-MM` | `2026-10` |
| `estimasi_tagihan` | Float/Int | - | Total `tarif_dipakai` dari seluruh sesi `Hadir` | Rupiah | `135000` |
| `nominal_aktual` | Float/Int | - | Total `nominal` pada `pembayaran_clean` | Rupiah | `120000` |
| `selisih` | Float/Int | - | `nominal_aktual - estimasi_tagihan` | Negatif = Kurang Bayar; Positif = Lebih Bayar | `-15000` |

---

## 🛠️ Panduan Penggunaan untuk Anggota Tim Lain

### 1. Untuk Tim Full-Stack (Database Supabase & Dashboard Web)
- **Import Data Awal (*Seeding*):** Gunakan urutan import berikut agar Foreign Key tidak error:
  1. `tutor_clean.csv` & `tarif_clean.csv`
  2. `siswa_clean.csv`
  3. `jadwal_clean.csv`
  4. `sesi_clean.csv` & `pembayaran_clean.csv`
- **Formula Query Utama Dashboard:**
  - **Pemasukan Aktual Bulan Dipilih:** `SUM(nominal)` dari `pembayaran_clean` WHERE `tahun_bulan = <dipilih>`.
  - **Estimasi Pemasukan:** `SUM(tarif_dipakai)` dari `sesi_clean` WHERE `status = 'Hadir'` AND `tahun_bulan = <dipilih>`.
  - **Les Terlaksana:** `COUNT(*)` dari `sesi_clean` WHERE `status = 'Hadir'` (filter per minggu/bulan).
  - **Murid Unik Minggu Ini:** `COUNT(DISTINCT siswa_id)` dari `sesi_clean` WHERE `status = 'Hadir'` AND `minggu_iso = <dipilih>`.
  - **Kotak `⚠ Peringatan`:** Tarik siswa yang muncul di `pembayaran_selisih_anomali.csv` (`selisih != 0`) serta cek validasi transaksi duplikat (`siswa_id`, `periode`, `nominal`, `tanggal_bayar` sama).

### 2. Untuk Tim AI Engineer (`Smart Fee Estimator` & `AI Summary`)
- **Endpoint `POST /predict-fee` (Smart Fee Estimator):**
  - Gunakan tabel `siswa_clean.csv` (155 baris) digabung dengan `tarif_clean.csv` sebagai referensi.
  - **Fitur Input (*Features*):** `jenis_les` (`Calistung`/`Mapel`), `lokasi_les` (`Tempat`/`Rumah`), `area` (`Tegalglagah`/`Luar`) atau `desa`, serta `durasi` (referensi `tarif_clean`).
  - **Target (`y`):** kolom `tarif` (Integer, `15000`–`50000`).
  - **Catatan Penting:** Karena `tarif` pada area `Tegalglagah` bersifat deterministik (`15000` atau `20000`) sedangkan area `Luar` bervariasi (`20000–50000`), gunakan pemodelan klasifikasi/regresi (`LinearRegression` vs `RandomForestRegressor`) dan lakukan *stratified split* berdasarkan `area` + `jenis_les` agar tidak terjadi ketimpangan data uji.
- **Endpoint `POST /ai-summary`:**
  - Kirimkan angka agregat JSON dari `pembayaran_clean` dan `sesi_clean` (bukan data mentah/nama siswa) untuk menjaga privasi dan efisiensi token Gemini API.
