# 📋 Laporan Temuan & Permintaan Revisi — Tim Data Science ke Tim Full-Stack

**Proyek:** Sistem Manajemen & Pemantauan Keuangan Guru Privat (Capstone A26-CS295)  
**Dari:** Tim Data Science  
**Kepada:** Tim Full-Stack  
**Tujuan:** Menyelaraskan hasil *data wrangling*, EDA, dan kebutuhan fitur AI/ML dari dataset `data-science/data/cleaned/` dengan implementasi Database, Backend API, dan Dashboard Frontend.

> **Keterangan Label:**  
> Item bertanda **📊 [DS-HIGHLIGHT]** adalah temuan yang **berkaitan langsung dengan output, skema, atau temuan analisis Data Science** dan berdampak pada validitas angka di Dashboard maupun integrasi model AI.

---

## Ringkasan Eksekutif

Saat dilakukan pengujian jalannya aplikasi secara lokal dan pemeriksaan kesesuaian terhadap artefak Tim Data Science (`data-science/DATA_DICTIONARY.md` & `data-science/data/cleaned/`), ditemukan **3 kelompok masalah utama**:

1. **Dataset bersih Tim DS belum terintegrasi & tidak kompatibel dengan skrip `seed.js` / `schema.prisma`** (nama file, nama kolom, dan *price list* berbeda).
2. **Beberapa bug logika pada Dashboard (`dashboard.service.js` & `DashboardPage.jsx`)** yang menyebabkan angka KPI, filter wilayah, dan deteksi anomali tidak sesuai dengan formula & temuan EDA Tim DS.
3. **Komponen AI & visualisasi insight EDA belum terpasang penuh** (`AiSummaryCard` belum dirender di Dashboard, serta mode mock estimasi tarif belum merespons parameter fitur).

---

## 1. 📊 [DS-HIGHLIGHT] Ketidaksesuaian Dataset & Skema Database (Data Science ↔ Backend)

### 1.1 Dataset `data-science/data/cleaned/` Belum Terhubung ke Seeding
- **Lokasi:** `backend/data/` & `backend/prisma/seed.js` (baris 7–8, 45–47)
- **Kondisi Saat Ini:** Folder `backend/data/` masih kosong (hanya `.gitkeep`), sehingga `seed.js` selalu fallback ke data sintetis kecil (`30` siswa, `8` tutor, periode Okt–Nov 2026) — bukan dataset bersih Tim DS (`155` siswa, `4.678` sesi, `496` pembayaran, periode 1 Sept – 27 Nov 2026).
- **Dampak DS:** Angka dan distribusi pada demo aplikasi tidak mencerminkan hasil EDA (`02_eda.ipynb`) maupun data wawancara UMKM (85 murid Miss Nellam + 70 murid tutor lain).

### 1.2 Ketidakcocokan Nama File & Nama Kolom CSV (Akan Error Saat Di-import)
- **Lokasi:** `backend/prisma/seed.js` (baris 8, 46, 50) vs `data-science/data/cleaned/*.csv`
- **Detail Ketidaksesuaian:**
  | Aspek | Output Tim DS (`data/cleaned/`) | Ekspektasi `backend/prisma/seed.js` | Status |
  |---|---|---|---|
  | Nama file CSV | `tutor_clean.csv`, `siswa_clean.csv`, dst. | `tutor.csv`, `siswa.csv`, dst. | ❌ Tidak cocok |
  | Kolom nama tutor | `nama_tutor` (dan `nama_panggilan`) | `nama` (wajib diisi) | ❌ Crash saat seed |
  | Kolom metode bayar | `metode` (raw: `OVO`, `BCA`, `transfer`), `metode_kategori` (`Cash`/`Transfer`), `channel_bayar` | `metode` (hanya 1 kolom) | ⚠️ Raw value masuk jika tidak di-map ke `metode_kategori` |
- **Saran Revisi:**
  - Izinkan `seed.js` membaca langsung dari `data-science/data/cleaned/*_clean.csv` (atau menerima kedua format nama file).
  - Map `r.nama || r.nama_tutor` pada `tutor`, dan map `r.metode_kategori || r.metode` pada `pembayaran`.

### 1.3 Kolom Hasil *Feature Engineering* Tim DS Hilang di `schema.prisma`
- **Lokasi:** `backend/prisma/schema.prisma`
- **Kolom yang belum terakomodasi:**
  - `area` (`Tegalglagah` / `Luar`) & `desa` pada tabel `tutor` dan `siswa`. Karena tidak disimpan, backend terpaksa menebak area menggunakan regex `/tegalglagah/i` pada teks bebas `alamat` — rawan salah jika alamat kosong (`is_alamat_missing = True` pada 2 siswa) atau penulisan berbeda.
  - `slot_waktu` (`Pagi`, `Siang`, `Sore`, `Malam`) pada tabel `jadwal` (fitur utama temuan EDA #4).
  - `metode_kategori` & `channel_bayar` pada tabel `pembayaran` (berguna untuk analisis metode bayar Cash vs e-Wallet/Bank).
- **Saran Revisi:** Tambahkan kolom opsional `area` & `desa` pada `Siswa`/`Tutor` (minimal `area` agar filter & perhitungan tarif akurat), serta pertimbangkan `channel_bayar` pada `Pembayaran`.

### 1.4 Price List Sintetis Berbeda dengan `tarif_clean.csv`
- **Lokasi:** `backend/prisma/seed.js` (baris 83–95) vs `data-science/data/cleaned/tarif_clean.csv`
- **Kondisi Saat Ini:**
  - `tarif_clean.csv` resmi memiliki **6 baris**: area `Tegalglagah` bersifat **tarif tetap** (`harga_min == harga_max`: `Rp 15.000` atau `Rp 20.000`), dan **tidak ada** kombinasi `Tempat + Luar`.
  - `seed.js` membuat **8 baris** dengan rentang buatan (`harga_max = harga_min + 10.000`).
- **Dampak DS/AI:** Halaman `EstimasiTarifPage` (mode mock) menampilkan kisaran harga untuk `Tegalglagah`, padahal seharusnya muncul status **"Tarif Tetap Standar"** sesuai aturan bisnis & `DATA_DICTIONARY.md`.

---

## 2. 📊 [DS-HIGHLIGHT] Bug & Anomali Logika Dashboard (`dashboard.service.js` & `DashboardPage.jsx`)

### 2.1 Filter `Area = "Luar"` Rusak — Selalu Mengembalikan `0`
- **Lokasi:** `backend/src/services/dashboard.service.js` (baris 16) & `frontend/src/pages/DashboardPage.jsx` (baris 106–110)
- **Penyebab:**
  ```js
  // dashboard.service.js:16
  ...(filters.area ? { alamat: { contains: filters.area, mode: 'insensitive' } } : {})
  ```
  Ketika user memilih dropdown `Area = "Luar"`, backend mencari kata literal `"Luar"` di kolom `alamat` (contoh isi alamat: `"Desa Slatri, Brebes"`). Tidak ada alamat yang mengandung kata `"Luar"`, sehingga seluruh KPI & grafik menjadi `0`.
- **Dampak DS:** Temuan EDA #5 menunjukkan **Area Luar menyumbang pendapatan lebih besar (Rp 48,15 jt) dibanding Tegalglagah (Rp 43,50 jt)** — namun pengguna justru tidak bisa memfilter Area Luar di Dashboard.
- **Saran Revisi:** Jika masih berbasis `alamat`, ubah filter `Luar` menjadi:
  ```js
  filters.area === 'Luar'
    ? { NOT: { alamat: { contains: 'Tegalglagah', mode: 'insensitive' } } }
    : { alamat: { contains: filters.area, mode: 'insensitive' } }
  ```
  *(Lebih ideal: filter langsung pada kolom `area` setelah ditambahkan di Prisma).*

### 2.2 KPI "Murid Minggu Ini" Selalu `0` untuk Bulan Historis
- **Lokasi:** `backend/src/services/dashboard.service.js` (baris 30)
- **Penyebab:**
  ```js
  const uniqueWeeklyStudents = new Set(
    weekSessions.filter(s => new Date(s.tanggal) >= new Date(Date.now() - 7 * 86400000)).map(s => s.siswa_id)
  ).size;
  ```
  `weekSessions` sudah difilter pada bulan terpilih (`start..end`), lalu difilter lagi dengan `Date.now() - 7 hari`. Akibatnya, saat melihat data Oktober atau November 2026 (atau bulan lalu mana pun), KPI ini selalu `0`.
- **Saran Revisi:** Sesuaikan dengan panduan di `DATA_DICTIONARY.md` (baris 196): hitung berdasarkan 7 hari terakhir dari **rentang bulan terpilih** (atau `minggu_iso` terakhir yang memiliki data pada bulan tersebut), bukan selalu relatif ke `Date.now()`.

### 2.3 📊 [DS-HIGHLIGHT] Temuan Utama Anomali Keuangan DS (`Kurang/Lebih Bayar` per Siswa) Belum Ada di Kotak "Perlu Dicek"
- **Lokasi:** `backend/src/services/dashboard.service.js` (baris 50–79)
- **Temuan EDA #2 Tim DS:**
  - Di level total, estimasi (`Rp 91.670.000`) vs aktual (`Rp 91.650.000`) tampak hanya berselisih `-Rp 20.000`.
  - Namun di level siswa (`pembayaran_selisih_anomali.csv`), terdapat **26 kasus selisih** (`13` kurang bayar & `13` lebih bayar) yang saling menutupi di angka agregat.
- **Kondisi Saat Ini:** `getAlerts()` hanya memeriksa `PEMBAYARAN_GANDA`, `JADWAL_TANPA_ABSENSI`, dan `NOMINAL_DI_LUAR_RENTANG`, **belum melakukan rekonsiliasi `estimasi_tagihan` vs `nominal_aktual` per siswa per bulan**.
- **Saran Revisi:** Tambahkan deteksi anomali `SELISIH_TAGIHAN` di `getAlerts()` dengan membandingkan total `sesi.tarif_dipakai` (`status = 'Hadir'`) dan total `pembayaran.nominal` per `siswa_id` pada bulan terpilih (tandai `Kurang Bayar` jika aktual < estimasi, `Lebih Bayar` jika aktual > estimasi).

### 2.4 False Positive & Urutan Prioritas pada `getAlerts()`
- **Lokasi:** `backend/src/services/dashboard.service.js` (baris 40, 46, 62–63)
- **Masalah:**
  1. **`PEMBAYARAN_GANDA` False Positive:** Memicu alert setiap kali `rows.length > 1` dalam sebulan. Padahal siswa dengan skema **`periode = 'Harian'`** memang membayar lebih dari sekali per bulan.
  2. **Alert Kritis Tertutup oleh Alert `info`:** `peringatan: alerts.slice(0, 5)` langsung memotong 5 item pertama tanpa mengurutkan `severity`. Jika ada banyak `JADWAL_TANPA_ABSENSI` (`info`), alert keuangan penting (`warning`) tidak tampil.
  3. **Filter tidak diteruskan:** `getAlerts()` mengabaikan filter `jenis_les` dan `area` dari Dashboard.
- **Saran Revisi:**
  - Deteksi duplikat berdasarkan `(siswa_id, periode, nominal, tanggal_bayar)` sesuai `DATA_DICTIONARY.md` baris 197, atau batasi cek `> 1 transaksi/bulan` khusus untuk `periode === 'Bulanan'`.
  - Urutkan `alerts` berdasarkan prioritas (`warning` dulu, baru `info`), dan kirim `total_peringatan` agar user tahu jika masih ada alert lain.
  - Teruskan filter `jenis_les` dan `area` ke `getAlerts()`.

### 2.5 Inkonsistensi Metrik & Grafik Dashboard
- **Pemasukan per Tutor (`dashboard.service.js:35` & `DashboardPage.jsx:170`):**
  - Menghitung dari `sessions` (`tarif_dipakai` = **estimasi**), bukan `payments` (**aktual**). Sebaiknya beri label jelas *"Estimasi per Tutor"* atau tampilkan perbandingan estimasi vs aktual.
  - Di frontend dipotong `.slice(0, 6)`, padahal terdapat **8 tutor aktif** (2 tutor tidak terlihat).
- **Bucket Mingguan W1–W4 (`dashboard.service.js:31`):**
  - `Math.min(3, Math.floor((day - 1) / 7))` menggabungkan tanggal 22–31 ke `W4` (10 hari vs 7 hari di W1–W3), sehingga grafik mingguan menjadi bias. Gunakan `W1–W5` atau `minggu_iso`.
- **Format Sumbu Y Grafik (`DashboardPage.jsx:143`):**
  - `Math.round(value / 1000000) + 'jt'` membuat angka `< Rp 500.000` (misal saat filter 1 tutor) tampil sebagai `0jt`. Gunakan format dinamis (`rb` untuk ribuan, `jt` dengan 1 desimal untuk jutaan).
- **Default Bulan Kosong (`DashboardPage.jsx:27`):**
  - Saat bulan berjalan belum memiliki data (mis. Desember 2026 saat data historis Sept–Nov 2026), seluruh Dashboard tampil `0` tanpa keterangan. Disarankan menampilkan notice/tombol cepat ke bulan terakhir yang memiliki data (atau auto-select bulan terakhir yang ada datanya).

---

## 3. 📊 [DS-HIGHLIGHT] Fitur AI & Insight EDA yang Belum Terpasang / Belum Optimal

### 3.1 `AiSummaryCard` Belum Ditampilkan di Dashboard
- **Lokasi:** `frontend/src/components/AiSummaryCard.jsx` & `frontend/src/pages/DashboardPage.jsx`
- **Kondisi Saat Ini:** Komponen `AiSummaryCard` sudah selesai dibuat dan didokumentasikan di `README-PHASE5.md`, namun belum diimpor dan belum dirender di `DashboardPage.jsx`.
- **Saran Revisi:** Pasang `<AiSummaryCard month={month} tutorId={filter.tutor_id} />` di bagian atas `DashboardPage.jsx` sesuai spesifikasi Fase 5.

### 3.2 Insight Penting dari EDA (`02_eda.ipynb`) yang Belum Tampil di Dashboard
Berdasarkan hasil EDA Tim DS, berikut metrik bernilai bisnis tinggi yang belum divisualisasikan:
1. **Breakdown Pendapatan per Area (`Tegalglagah` vs `Luar`)** — penting karena Area Luar justru menjadi penyumbang pendapatan terbesar.
2. **Distribusi `slot_waktu` (`Pagi` / `Siang` / `Sore` / `Malam`)** — EDA menemukan **Pagi (< 12:00)** adalah jam terpadat (`1.631` sesi), sangat berguna untuk alokasi tutor.
3. **Rasio Kehadiran (`Hadir` vs `Izin` vs `Libur`)** — saat ini Dashboard hanya menampilkan jumlah sesi `Hadir` tanpa persentase kehadiran (`92,2%` Hadir, `4,9%` Izin, `2,8%` Libur).
4. **Indikator Data Parsial** — untuk bulan yang datanya belum penuh (mis. November 2026 s/d 27 Nov), perlu catatan rentang tanggal data agar angka perbandingan `% dari bulan lalu` (`-13,3%`) tidak disalahartikan sebagai penurunan performa riil.

### 3.3 Mode Mock `predictFee` Mengabaikan Fitur `durasi_menit` & `jarak_km`
- **Lokasi:** `backend/src/services/ai.service.js` (baris 48–54)
- **Kondisi Saat Ini:** Saat `AI_MOCK_MODE=true`, backend hanya mengembalikan nilai tengah `(harga_min + harga_max) / 2` dari tabel `tarif`. Mengubah durasi (`45` → `90` menit) atau jarak tempuh (`2` → `12` km) tidak mengubah rekomendasi tarif sama sekali.
- **Saran Revisi:** Untuk area `Luar` yang memiliki rentang harga, buat simulasi mock menyesuaikan skor bobot `durasi_menit` & `jarak_km` dalam rentang `[harga_min, harga_max]`, sambil menunggu integrasi endpoint FastAPI dari model ML (`3_data_prep_and_modeling.ipynb`).

---

## 4. Checklist Prioritas Revisi untuk Tim Full-Stack

### 🔴 Prioritas 0 (Kritis — Bug & Integritas Data)
- [ ] **Perbaiki filter `Area = "Luar"`** di `dashboard.service.js:16` (jangan mencari substring `"Luar"` pada `alamat`).
- [ ] **Perbaiki KPI `Murid Minggu Ini`** di `dashboard.service.js:30` agar mengikuti rentang bulan terpilih, bukan `Date.now() - 7 hari`.
- [ ] **Tambahkan alert `SELISIH_TAGIHAN` (`Kurang/Lebih Bayar` per siswa)** di `dashboard.service.js` sesuai `pembayaran_selisih_anomali.csv`.
- [ ] **Perbaiki false positive `PEMBAYARAN_GANDA`** untuk pembayaran `Harian`, urutkan alert berdasarkan `severity`, dan teruskan filter `jenis_les`/`area` ke `getAlerts()`.
- [ ] **Pasang `<AiSummaryCard />`** di `DashboardPage.jsx`.

### 🟡 Prioritas 1 (Penyelarasan Dataset DS & Grafik)
- [ ] **Hubungkan `seed.js` ke `data-science/data/cleaned/*_clean.csv`** dengan mapping `nama_tutor` → `nama` dan `metode_kategori` → `metode` (serta gunakan `tarif_clean.csv` resmi 6 baris).
- [ ] **Tambahkan kolom `area`** (dan opsional `desa`, `channel_bayar`) di `schema.prisma` agar backend tidak bergantung pada regex alamat.
- [ ] **Perbaiki grafik Dashboard:** format sumbu Y (`rb`/`jt`), bucket mingguan `W1–W5` (atau `minggu_iso`), tampilkan seluruh 8 tutor, dan beri fallback/info jika bulan berjalan belum ada data.

### 🟢 Prioritas 2 (Pengayaan Insight DS & AI)
- [ ] **Tambahkan visualisasi EDA** di Dashboard: Breakdown Area (`Tegalglagah` vs `Luar`), Rasio Kehadiran (`Hadir`/`Izin`/`Libur`), dan Slot Waktu Tersibuk (`Pagi`/`Siang`/`Sore`/`Malam`).
- [ ] **Perbarui mock `predictFee`** di `ai.service.js` agar merespons `durasi_menit` dan `jarak_km` (hingga model ML FastAPI aktif).

