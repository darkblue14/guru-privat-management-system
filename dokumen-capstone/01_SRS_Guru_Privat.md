# Software Requirements Specification (SRS)
**Sistem Manajemen & Monitoring Keuangan Guru Privat** — versi 1.1 (selaras implementasi Capstone `A26-CS295`)

## 1. Pendahuluan
* **Tujuan:** Menetapkan spesifikasi kebutuhan fungsional, non-fungsional, antarmuka, dan basis data sistem manajemen operasional & keuangan UMKM bimbingan belajar Guru Privat (Brebes).
* **Lingkup Produk:** Pencatatan presensi harian bertarif per sesi, pembayaran fleksibel berbasis sesi terpilih, dashboard ringkasan bulan berjalan, halaman laporan & ekspor CSV, manajemen data master, estimasi tarif berbasis Machine Learning (AE), serta ringkasan bisnis AI.
* **Di Luar Lingkup (Out-of-Scope):** Payment gateway otomatis, sistem penggajian tutor, bot WhatsApp otomatis, presensi GPS/biometrik, serta pemberian keringanan/diskon tagihan.
* **Pengguna Utama:** Admin / Founder (Mbak Nella) dan Tutor (8 pengajar cabang). Prioritas penggunaan melalui browser HP (`mobile-first`) dan desktop.
* **Teknologi:** Frontend (React 18, Vite, Tailwind CSS, Recharts, Axios), Backend (Node.js, Express, Joi, Prisma ORM, JWT + HttpOnly Cookie), Database (PostgreSQL), dan Microservice AI (FastAPI).

---

## 2. Deskripsi Umum & Hak Akses
| Aktor | Hak Akses |
|---|---|
| **Admin (`ADMIN`)** | Akses penuh: Dashboard bulan ini, Laporan & filter lengkap, Absensi seluruh tutor, Pembayaran, Riwayat & Export CSV, Master Data (Tutor, Siswa, Tarif, Jadwal), Estimasi Tarif AI, dan Pengaturan Profil sendiri. |
| **Tutor (`TUTOR`)** | Akses terbatas pada siswa/jadwal miliknya: melihat Jadwal Mengajar, mencatat Absensi (termasuk sesi tambahan, tarif sesi, & Estimasi Tarif AI inline), mencatat Pembayaran khusus siswa binaannya, dan Pengaturan Profil sendiri. Dilarang mengakses Dashboard/Laporan/Master global maupun data tutor lain. |

---

## 3. Kebutuhan Fungsional

### 3.1 Umum & Autentikasi
| ID | Kebutuhan | Status |
|---|---|---|
| FR-01 | Login email & password dengan sesi cookie `HttpOnly` (`POST /auth/login`, `GET /auth/me`, `POST /auth/logout`) | ✅ Terimplementasi |
| FR-02 | Pembatasan akses berdasarkan peran (`ADMIN` / `TUTOR`) dan verifikasi origin tepercaya | ✅ Terimplementasi |
| FR-03 | Registrasi akun tutor menggunakan kode undangan sekali pakai (`POST /auth/register/tutor`) | ✅ Terimplementasi |
| FR-04 | Navigasi responsif: sidebar tetap pada desktop (`>= lg`) tanpa header bar atas, serta drawer hamburger pada mobile/tablet (`< lg`) | ✅ Terimplementasi |
| FR-05 | Pengaturan profil mandiri: ubah nama tampilan, ubah email login (konfirmasi password saat ini), dan ubah password minimal 12 karakter (`PATCH /auth/profile`, `PATCH /auth/password`) | ✅ Terimplementasi |

### 3.2 Modul Tutor
| ID | Kebutuhan | Status |
|---|---|---|
| FR-T01 | Melihat daftar jadwal mengajar aktif milik sendiri (`GET /tutor/schedules`) | ✅ Terimplementasi |
| FR-T02 | Mencatat absensi (`Hadir`/`Izin`/`Libur` + tarif sesi + tipe pembelajaran + tempat belajar + catatan) untuk jadwal milik sendiri (`GET/POST /tutor/attendance`) | ✅ Terimplementasi |
| FR-T03 | Melihat daftar siswa binaan milik sendiri untuk keperluan sesi tambahan & pembayaran (`GET /tutor/students`) | ✅ Terimplementasi |
| FR-T04 | Mencatat sesi tambahan di luar jadwal rutin khusus siswa binaannya (`POST /tutor/attendance/extra`) | ✅ Terimplementasi |
| FR-T05 | Menghitung estimasi tarif sesi menggunakan layanan ML AE langsung di alur absensi (`POST /tutor/predict-fee`) | ✅ Terimplementasi |
| FR-T06 | Mencatat pembayaran siswa binaannya dengan memilih sesi `Hadir` yang belum dibayar melalui *bottom sheet* (mobile) / dialog overlay (desktop) (`GET /tutor/payments/unpaid-sessions`, `POST /tutor/payments`) | ✅ Terimplementasi |
| FR-T07 | Mengubah nama, email login, dan password akun sendiri (`/tutor/profil`) | ✅ Terimplementasi |
| FR-T08 | Melihat riwayat absensi & rekap sesi bulanan pribadi khusus tutor | ⏳ Rencana pengembangan berikutnya |
| FR-T09 | Pembuatan kode undangan akun tutor langsung dari UI Admin (`GET /master/tutor-invites`, `POST /master/tutor-invites/:tutorId`) | ✅ Terimplementasi |

### 3.3 Modul Admin
| ID | Kebutuhan | Status |
|---|---|---|
| FR-A01 | Dashboard bulan berjalan (tanpa filter): Aksi Cepat → Ringkasan Bisnis AI → 4 KPI (*Pemasukan*, *Sesi terlaksana*, *Kehadiran %*, *Murid aktif*) → *Pemasukan per Minggu* (`W1`–`W5` + penanda `puncak` + Refresh) & *Perlu Dicek* (anomali) → *Tutor Teratas* & Donut *Jenis Les* / *Tempat Belajar* → *Kepadatan Les per Hari* | ✅ Terimplementasi |
| FR-A02 | Aksi Cepat di bagian paling atas Dashboard (*Catat Absensi*, *Pembayaran Baru*, *Estimasi Tarif*) | ✅ Terimplementasi |
| FR-A03 | Halaman Laporan (`/laporan`): filter Periode (`3m`, `6m`, `12m`, atau `bulan` tertentu), Tutor, Jenis Les, Lokasi, Status; 3 KPI; grafik *Pemasukan per bulan* interaktif; tabel/kartu *Detail sesi* berpaginasi; serta Export CSV (`GET /laporan`, `GET /laporan/export`) | ✅ Terimplementasi |
| FR-A04 | Absensi harian per jadwal, simpan massal, sesi luar jadwal, serta penyesuaian tarif/tipe/lokasi per sesi dibantu Estimasi AI inline | ✅ Terimplementasi |
| FR-A05 | Pembayaran berbasis pilih sesi (`GET /pembayaran/sesi-belum-bayar`, `POST /pembayaran`): pilih siswa → pilih sesi `Hadir` yang belum dibayar (filter tipe & rentang tanggal otomatis memilih sesi) → nominal = `Σ tarif_dipakai` di server (tanpa keringanan) → metode `Transfer`/`Cash` | ✅ Terimplementasi |
| FR-A06 | Penguncian sesi lunas: satu sesi hanya dapat dibayar sekali, dan sesi yang sudah tertaut pembayaran tidak dapat diubah absensinya (`409 Conflict`) | ✅ Terimplementasi |
| FR-A07 | Riwayat sesi & pembayaran lengkap dengan filter multi-kriteria dan Export CSV (`/riwayat`) | ✅ Terimplementasi |
| FR-A08 | CRUD Data Master (`Tutor`, `Siswa`, `Tarif`, `Jadwal`) dengan nonaktifasi lunak (*soft-deactivate*) | ✅ Terimplementasi |
| FR-A09 | Kalkulator mandiri Estimasi Tarif 4 parameter (`Calistung`/`Mapel`, `Di Tempat Les`/`Di Tempat Pelajar`, durasi, jarak sekali jalan) + simulasi paket 8x/12x (`POST /ai/predict-fee`) | ✅ Terimplementasi |
| FR-A10 | Ringkasan Bisnis AI 1-klik dengan cache `data_fingerprint`, riwayat tersimpan (`ai_summary_history`), dan *rule-based fallback* (`POST /ai/summary`, `GET /ai/summary/history`) | ✅ Terimplementasi |

---

## 4. Kebutuhan Non-Fungsional
| ID | Kategori | Spesifikasi |
|---|---|---|
| NFR-01 | Performa | Code-splitting per halaman (`React.lazy`), animasi grafik dimatikan, tanpa `backdrop-blur` atau gradien berat di banyak elemen, serta *skeleton loading* saat data dimuat agar ringan di HP kelas menengah. |
| NFR-02 | Keamanan | Cookie `HttpOnly` + JWT HS256, validasi Joi pada seluruh endpoint tulis & query, pengecekan peran & kepemilikan siswa (`403 Forbidden`), serta `AI_API_SECRET` disimpan eksklusif di server backend. |
| NFR-03 | Kegunaan (Usability) | *Mobile-first* (mulai 320px), target sentuh `>= 44px`, kontras teks `>= 4.5:1`, input putih solid berborder jelas, serta ukuran font input `16px` di HP untuk mencegah zoom otomatis iOS. |
| NFR-04 | Keandalan | Simpan massal absensi & pelunasan multi-sesi dibungkus `prisma.$transaction`; panggilan layanan AI memiliki timeout & *rule-based fallback*. |
| NFR-05 | Bahasa | Seluruh label UI, format mata uang Rupiah (`Rp`), nama hari (`Senin`–`Minggu`), dan pesan error berbahasa Indonesia. |

---

## 5. Spesifikasi Antarmuka & Basis Data

### 5.1 Kebutuhan UI/UX
Rincian lengkap tata letak, palet warna, dan skala komponen mengacu pada [02_SITEMAP_DAN_PALET_UIUX.md](./02_SITEMAP_DAN_PALET_UIUX.md).

### 5.2 Perubahan Skema Basis Data (Tarif Sesi & Pembayaran per Sesi)
Migrasi: `backend/prisma/migrations/20261214100000_link_sesi_to_pembayaran/migration.sql` (bersifat *additive*, mempertahankan seluruh kolom dataset tim Data Science).

| Tabel & Kolom | Fungsi |
|---|---|
| `sesi.bayar_id` (baru, nullable, FK → `pembayaran.bayar_id`, indexed) | `NULL` menandakan sesi belum dibayar; terisi otomatis saat sesi dibayar dalam transaksi. |
| `sesi.jenis_les` & `sesi.lokasi_les` (baru, nullable) | Menyimpan tipe pembelajaran & tempat belajar khusus sesi jika berbeda dari profil siswa (data historis yang `NULL` otomatis *fallback* ke profil siswa). |
| `sesi.tarif_dipakai` | Menyimpan tarif aktual tiap pertemuan (default dari `siswa.tarif`, dapat disesuaikan per sesi). |
| `pembayaran.periode` | Kolom tetap dipertahankan untuk kompatibilitas data historis DS; transaksi baru memakai nilai default `'Sesi'`. |
| `pembayaran.nominal` | Dihitung ulang di sisi server (`Σ sesi.tarif_dipakai` dari `sesi_ids` terpilih). |

---

## 6. Kriteria Penerimaan Ringkas
1. Akun Tutor A ditolak (`403`) saat mencoba membaca/mencatat absensi atau pembayaran siswa milik Tutor B.
2. Satu sesi `Hadir` tidak dapat dibayar dua kali (`409`), dan sesi yang sudah berstatus Lunas terkunci dari perubahan absensi.
3. Simpan absensi baru + pembayaran baru di akun Tutor → angka KPI pada Dashboard Admin & Laporan langsung terupdate.
4. Seluruh halaman nyaman digunakan pada viewport mobile `390px` tanpa *horizontal scroll*, dan pada desktop `>= 1024px` memanfaatkan tata letak multi-kolom secara penuh.
