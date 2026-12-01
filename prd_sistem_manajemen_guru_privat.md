# Product Requirements Document (PRD): Sistem Manajemen & Monitoring Keuangan Guru Privat

**Versi Dokumen:** 1.0 (MVP Capstone — Agent-Ready Blueprint)  
**Program & ID Tim:** Asah 2026 led by Dicoding supported by GoTo | **ID Tim:** `A26-CS295`  
**Objek UMKM:** Bimbingan Belajar Guru Privat (Brebes — 8 Tutor, ~110–120 Siswa Aktif)  
**Penanggung Jawab Fullstack:** Muhammad Fajri (`FS223B6Y1137`) — Frontend & Backend Developer  
**Kolaborator Lintas Path:**
* **Data Scientist (DS):** Dyah Nayla Amalia Putri (`DS297B6X0492`), Salsabila Yufli Ramadhani (`DS297B6X1973`)
* **AI Engineer (AE):** Boy Ishwara Aditama (`AE128B6Y0351`), Adelio Rais Fikri (`AE128B6Y0037`)

---

## 1. Ringkasan Eksekutif & Cakupan MVP

Guru Privat adalah UMKM bimbingan belajar berbasis di Brebes yang menaungi 8 tutor dan melayani sekitar 110–120 siswa aktif (dengan 155 data profil sintetis pada dataset pengujian) di 3 kecamatan untuk layanan **Calistung** dan **Mapel**, baik melalui sesi di tempat les maupun privat datang ke rumah. Selama enam tahun beroperasi, pencatatan presensi harian, pembayaran (harian dan paket bulanan), serta penaksiran tarif berdasarkan jarak dan durasi masih dilakukan secara semi-manual melalui grup WhatsApp. Hal ini menyebabkan riwayat data mudah tercecer dan menyulitkan pengelola (Mbak Nella) memantau kondisi finansial secara cepat.

Dokumen PRD ini dirancang sebagai cetak biru pengembangan **Fullstack (Frontend & Backend)** dengan pendekatan **DS-Ready & AE-Ready**: seluruh fitur operasional transaksi, validasi data, database persisten, dan kerangka antarmuka responsif dibangun tuntas oleh tim Fullstack terlebih dahulu. Sementara itu, hasil analitik Data Science (KPI, grafik, deteksi anomali) dan layanan AI Engineer (Model ML Estimasi Tarif & Generative AI Financial Summary) disiapkan melalui kontrak API tetap serta mode *mock/fallback* sehingga dapat langsung disambungkan tanpa merombak kode inti.

### 1.1 Pilar Fitur Utama (In-Scope MVP)
1. **Pencatatan Presensi Harian Siswa:** Menampilkan jadwal sesi hari ini per tutor secara otomatis, pencatatan status kehadiran (`Hadir`/`Izin`/`Libur`) secara satuan atau massal, serta penambahan sesi di luar jadwal rutin.
2. **Pencatatan Pembayaran Les Fleksibel:** Form pencatatan pembayaran (`Bulanan`/`Harian`) dengan pilihan metode (`Transfer`/`Cash`), pengisian nominal otomatis berdasarkan tarif siswa dan jumlah sesi hadir, serta validasi ketat.
3. **Dashboard Monitoring Finansial & Operasional (Integrasi DS):** Menyajikan 4 KPI utama (*Pemasukan Bulan Ini*, *Estimasi Pemasukan*, *Les Terlaksana*, *Murid Minggu Ini*), grafik pemasukan mingguan & hari tersibuk, *breakdown* per tutor/jenis/lokasi, dan kotak deteksi peringatan anomali.
4. **Riwayat & Manajemen Master Data:** Halaman riwayat presensi dan pembayaran lengkap dengan filter multi-kriteria serta tombol **Export CSV**, dilengkapi manajemen master data (`Tutor`, `Siswa`, `Tarif`, `Jadwal`).
5. **Integrasi Layanan AI (Proxy Backend ke FastAPI AE):** Seluruh panggilan AI wajib melewati Backend Express (bukan langsung dari Frontend):
   * **Kartu AI Financial & Operational Summary** 1-klik di bagian atas Dashboard yang riwayat hasilnya tersimpan di database.
   * **Menu Mandiri "Estimasi Tarif"** (*stateless calculator*) berbasis model ML Scikit-Learn AE untuk mengecek standar tarif les secara cepat tanpa mengganggu tabel transaksi utama.

### 1.2 Ruang Lingkup di Luar MVP (Out-of-Scope)
Pendaftaran siswa baru mandiri (*self-registration*), presensi berbasis GPS/biometrik, sistem penggajian tutor otomatis, *reschedule* jadwal otomatis multi-tutor, integrasi langsung WhatsApp Cloud API bot, integrasi *payment gateway* perbankan/e-wallet, pengembangan modul bahan ajar, serta fitur manajemen tunggakan lanjutan.

---

## 2. Arsitektur Sistem & Tech Stack

Aplikasi menerapkan arsitektur **Decoupled (Terpisah)** antara Frontend, Backend Web, Database Persisten, dan Microservice AI (Tim AE). Frontend berkomunikasi dengan Backend melalui HTTP REST API menggunakan **Axios**, dan **dilarang keras** memanggil layanan Generative AI atau FastAPI AE secara langsung dari browser agar keamanan kredensial, validasi input, pencatatan riwayat database, dan penanganan *fallback* terkendali penuh di sisi server.

```text
[Browser HP / Desktop Pengguna (Founder / Tutor)]
                     │
                     │ HTTPS / REST JSON (Axios)
                     ▼
┌─────────────────────────────────────────────────────┐
│  FRONTEND (React 18 + Vite + Tailwind CSS + Recharts)│  ──► Deploy: Netlify / Cloudflare Pages
└─────────────────────────────────────────────────────┘
                     │
                     │ Networking Call via Axios (/api/v1/*)
                     ▼
┌─────────────────────────────────────────────────────┐
│  BACKEND (Node.js + Express + Joi + Prisma ORM)     │  ──► Deploy: Render (Free Web Service)
│  - Schema Validation (Joi) & Global Error Handler   │
│  - Business Logic, CRUD & 8 Query Agregasi DS       │
│  - AI Proxy + Rule-Based Fallback + History Logger  │
└─────────────────────────┬───────────────────────────┘
                          │                           │
          SQL via Prisma  │                           │ HTTPS via Axios (Timeout 12s)
                          ▼                           ▼
┌───────────────────────────────┐       ┌──────────────────────────────────────────┐
│ POSTGRESQL DATABASE           │       │ AI MICROSERVICE (Tim AE - FastAPI)       │
│ (Neon / Supabase Free Tier)   │       │ - POST /predict-fee (Scikit-Learn RF/LR) │
│ - 6 Tabel Inti DS             │       │ - POST /ai-summary (Gemini 2.5 Flash)    │
│ - 1 Tabel ai_summary_history  │       │ Deploy: Hugging Face Spaces (Port 7860)  │
└───────────────────────────────┘       └──────────────────────────────────────────┘
```

### 2.1 Spesifikasi Tech Stack & Pemenuhan Kriteria

| Lapisan | Teknologi Dipilih | Alasan Pemilihan & Pemenuhan Kriteria Capstone |
| :--- | :--- | :--- |
| **Frontend Bundler & Core** | **React 18 + Vite (JS/TS)** | Memenuhi kriteria *module bundler* modern (Vite), *build* cepat, dan arsitektur komponen terstruktur. |
| **CSS & UI Component** | **Tailwind CSS + shadcn/ui (Radix) + Lucide React** | Antarmuka modern, responsif (*mobile-first*), konsisten, dan mencerminkan keputusan desain yang jelas. |
| **Visualisasi Grafik (DS)** | **Recharts** | Grafik deklaratif responsif untuk *vertical bar chart* (pemasukan/minggu) dan *horizontal bar chart* (les/hari). |
| **Networking Calls** | **Axios (FE & BE)** | Memenuhi kriteria wajib Axios; mendukung *interceptor* error terpusat, *timeout*, dan `baseURL` dari env. |
| **Routing Frontend** | **React Router v6** | Navigasi bersih antar halaman Dashboard, Absensi, Pembayaran, Riwayat, Estimasi Tarif, dan Master Data. |
| **Backend Framework** | **Node.js (v20 LTS) + Express.js** | Memenuhi kriteria wajib Express dengan konvensi URL REST API `/api/v1/<resource>`. |
| **Schema Validation** | **Joi** | Memenuhi kriteria keandalan wajib validasi data di sisi Backend dengan pesan error spesifik per field. |
| **Database & ORM** | **PostgreSQL (Neon / Supabase) + Prisma ORM** | Data tersimpan persisten di *free tier* cloud; Prisma memudahkan AI Agent menjaga konsistensi 7 tabel & query agregasi. |
| **Utilitas & Keamanan BE** | **cors, helmet, morgan, dotenv, csv-stringify** | Pengamanan HTTP headers, manajemen CORS lintas domain, *request logging*, dan fitur Export CSV. |
| **Kolaborasi & Deploy** | **Git + GitHub; Cloudflare Pages / Netlify, Render, Neon** | Riwayat kode terkelola via Git/GitHub dan seluruh *stack* berjalan pada layanan *free tier*. |

---

## 3. Struktur Folder Proyek (Decoupled)

Frontend dan Backend dipisahkan menjadi dua direktori independen (`/frontend` dan `/backend`) dengan `package.json`, konfigurasi `.env`, dan *pipeline deployment* masing-masing.

### 3.1 Struktur Folder Frontend (`/frontend`)
```text
frontend/
├── public/
│   ├── favicon.svg
│   └── _redirects                 # Konfigurasi SPA routing (/* /index.html 200)
├── src/
│   ├── api/
│   │   ├── axiosClient.js         # Instance Axios + baseURL + error interceptor
│   │   ├── dashboardApi.js        # Endpoint dashboard, KPI, grafik, anomali
│   │   ├── absensiApi.js          # Endpoint jadwal hari ini, simpan absensi, sesi luar jadwal
│   │   ├── pembayaranApi.js       # Endpoint form pembayaran & auto-calculate nominal
│   │   ├── riwayatApi.js          # Endpoint tabel riwayat + download CSV
│   │   ├── masterApi.js           # CRUD Tutor, Siswa, Tarif, Jadwal
│   │   └── aiApi.js               # Panggilan ke Backend Proxy (/api/v1/ai/*)
│   ├── components/
│   │   ├── ui/                    # Komponen modern (Button, Card, Input, Select, Badge, Modal, Toast)
│   │   ├── layout/
│   │   │   ├── AppLayout.jsx      # Wrapper adaptif (Sidebar 220px Desktop + BottomNav Mobile)
│   │   │   ├── Sidebar.jsx        # Navigasi Desktop
│   │   │   └── BottomNav.jsx      # Navigasi Mobile (Dash, Absen, Bayar, Tarif, Lainnya)
│   │   ├── dashboard/
│   │   │   ├── AiSummaryCard.jsx  # Kartu Ringkasan Bisnis AI + Tombol 1-klik + Modal Riwayat AI
│   │   │   ├── KpiCardGrid.jsx    # 4 KPI Cards sejajar
│   │   │   ├── DashboardCharts.jsx# WeeklyIncomeChart & DailySessionChart (Recharts)
│   │   │   └── BreakdownAndAlerts.jsx # Breakdown Tutor/Jenis/Lokasi & Kotak Peringatan Anomali
│   │   └── common/
│   │       ├── LoadingState.jsx
│   │       ├── ErrorBanner.jsx
│   │       └── EmptyState.jsx
│   ├── pages/
│   │   ├── DashboardPage.jsx
│   │   ├── AbsensiPage.jsx
│   │   ├── PembayaranPage.jsx
│   │   ├── RiwayatPage.jsx
│   │   ├── EstimasiTarifPage.jsx  # Menu Mandiri ML AE (dengan Conditional UI ketat)
│   │   └── master/
│   │       ├── TutorPage.jsx
│   │       ├── SiswaPage.jsx
│   │       ├── TarifPage.jsx
│   │       └── JadwalPage.jsx
│   ├── utils/
│   │   ├── formatCurrency.js      # Helper format "Rp 35.000" / "Rp 4.500k"
│   │   ├── dateHelpers.js         # Konversi hari Indonesia (Senin-Minggu) & YYYY-MM-DD
│   │   └── distanceMapper.js      # Konversi dropdown menit tempuh HP ke angka jarak_km
│   ├── App.jsx                    # Konfigurasi React Router
│   ├── main.jsx
│   └── index.css                  # Konfigurasi Tailwind & Design Tokens
├── .env.example
├── index.html
├── package.json
├── tailwind.config.js
└── vite.config.js
```

### 3.2 Struktur Folder Backend (`/backend`)
```text
backend/
├── prisma/
│   ├── schema.prisma              # Definisi 6 Tabel Inti DS + 1 Tabel ai_summary_history
│   ├── migrations/                # Riwayat migrasi SQL PostgreSQL
│   └── seed.js                    # Script import 6 file CSV DS + mode generator dummy bawaan
├── data/                          # File CSV sintetis dari tim DS (untuk seeding)
│   ├── tutor.csv
│   ├── siswa.csv
│   ├── tarif.csv
│   ├── jadwal.csv
│   ├── sesi.csv
│   └── pembayaran.csv
├── src/
│   ├── config/
│   │   ├── env.js                 # Validasi & export environment variables
│   │   ├── prisma.js              # Singleton PrismaClient
│   │   └── aiHttpClient.js        # Instance Axios khusus menuju FastAPI AE (timeout 12s)
│   ├── middlewares/
│   │   ├── validateRequest.js     # Middleware eksekusi schema Joi (body, query, params)
│   │   ├── errorHandler.js        # Global error handler (Joi, Prisma, Axios/AI, 500)
│   │   └── notFoundHandler.js     # Handler 404 JSON standar
│   ├── validators/
│   │   ├── absensi.validator.js
│   │   ├── pembayaran.validator.js
│   │   ├── master.validator.js
│   │   └── ai.validator.js
│   ├── routes/
│   │   ├── index.js               # Mount semua route di bawah prefix /api/v1
│   │   ├── dashboard.routes.js
│   │   ├── absensi.routes.js
│   │   ├── pembayaran.routes.js
│   │   ├── riwayat.routes.js
│   │   ├── master.routes.js
│   │   └── ai.routes.js
│   ├── controllers/               # Handler HTTP Request/Response (tipis, delegasi ke services)
│   ├── services/
│   │   ├── dashboard.service.js   # Implementasi 8 query agregasi DS + deteksi anomali
│   │   ├── absensi.service.js     # Logika jadwal hari ini & transaksi simpan absensi
│   │   ├── pembayaran.service.js  # Auto-kalkulasi nominal & simpan pembayaran
│   │   ├── riwayat.service.js     # Filter, paginasi & stream Export CSV
│   │   ├── master.service.js      # CRUD + generator kode otomatis (T009, S156, dst.)
│   │   └── ai.service.js          # Proxy FastAPI + Mock Mode + Fallback + Simpan Riwayat Gen AI
│   ├── utils/
│   │   ├── apiResponse.js         # Helper format response sukses/error konsisten
│   │   ├── idGenerator.js         # Generator Primary Key (T001, S001, J001, SE001, B001)
│   │   └── AppError.js            # Custom Error class dengan HTTP status code
│   ├── app.js                     # Setup Express, CORS, Helmet, Morgan, Routes, Error Middleware
│   └── server.js                  # Entry point listen port
├── .env.example
└── package.json
```

---

## 4. Desain Database & Skema Data

Database menggunakan **PostgreSQL** (Neon / Supabase *free tier*) dengan mempertahankan kompatibilitas penuh terhadap **6 tabel inti rancangan Tim Data Science**, ditambah **1 tabel khusus (`ai_summary_history`)** untuk memenuhi kewajiban penyimpanan riwayat hasil layanan Generative AI.

| No | Nama Tabel | Primary Key | Fungsi Utama | Relasi Utama |
| :--- | :--- | :--- | :--- | :--- |
| 1 | `tutor` | `tutor_id` (`TEXT`, `T001`) | Master data 8 tutor & wilayah tugas | 1-to-Many ke `siswa`, `jadwal`, `sesi` |
| 2 | `siswa` | `siswa_id` (`TEXT`, `S001`) | Master ~120–155 siswa, jenis, lokasi, tarif | FK `tutor_id` $\rightarrow$ `tutor` |
| 3 | `tarif` | `tarif_id` (`TEXT`) | Referensi statis *price list* resmi UMKM | Tabel referensi independen |
| 4 | `jadwal` | `jadwal_id` (`TEXT`, `J001`) | Template jadwal rutin Senin–Minggu | FK `siswa_id`, `tutor_id` |
| 5 | `sesi` | `sesi_id` (`TEXT`, `SE001`) | Log absensi harian (`Hadir`/`Izin`/`Libur`) & tarif | FK `jadwal_id` (nullable), `siswa_id`, `tutor_id` |
| 6 | `pembayaran` | `bayar_id` (`TEXT`, `B001`) | Transaksi pembayaran `Bulanan`/`Harian` | FK `siswa_id`; `dicatat_oleh` (`tutor_id`/`'admin'`) |
| 7 | `ai_summary_history` | `id` (`UUID`) | Riwayat output Gen AI, metrik input & status | Independen (indeks `periode_bulan` & `created_at`) |

### 4.1 Skema Prisma (`backend/prisma/schema.prisma`)

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model Tutor {
  tutor_id   String   @id @db.VarChar(20) // Contoh: T001
  nama       String   @db.VarChar(120)
  wilayah    String   @db.VarChar(150)
  no_hp      String?  @db.VarChar(30)
  status     String   @default("Aktif") @db.VarChar(20) // Aktif | Nonaktif
  created_at DateTime @default(now())

  siswa      Siswa[]
  jadwal     Jadwal[]
  sesi       Sesi[]

  @@map("tutor")
}

model Siswa {
  siswa_id   String   @id @db.VarChar(20) // Contoh: S001
  nama       String   @db.VarChar(150)
  alamat     String   @db.VarChar(255)
  jenis_les  String   @db.VarChar(30)     // Calistung | Mapel
  lokasi_les String   @db.VarChar(30)     // Tempat | Rumah
  tutor_id   String   @db.VarChar(20)
  tarif      Int                          // Nominal tetap (Rp)
  status     String   @default("Aktif") @db.VarChar(20) // Aktif | Nonaktif
  created_at DateTime @default(now())

  tutor      Tutor        @relation(fields: [tutor_id], references: [tutor_id])
  jadwal     Jadwal[]
  sesi       Sesi[]
  pembayaran Pembayaran[]

  @@map("siswa")
}

model Tarif {
  tarif_id     String @id @db.VarChar(20)
  jenis_les    String @db.VarChar(30) // Calistung | Mapel
  lokasi_les   String @db.VarChar(30) // Tempat | Rumah
  area         String @db.VarChar(50) // Tegalglagah | Luar
  harga_min    Int
  harga_max    Int
  durasi_menit String @db.VarChar(30) // "30-45" atau "45-90"

  @@map("tarif")
}

model Jadwal {
  jadwal_id  String  @id @db.VarChar(20) // Contoh: J001
  siswa_id   String  @db.VarChar(20)
  tutor_id   String  @db.VarChar(20)
  hari       String  @db.VarChar(20)     // Senin .. Minggu
  jam_mulai  String  @db.VarChar(10)     // Format HH:MM
  tipe_sesi  String  @default("Individual") @db.VarChar(30) // Individual | Kelompok
  aktif      Boolean @default(true)

  siswa      Siswa   @relation(fields: [siswa_id], references: [siswa_id])
  tutor      Tutor   @relation(fields: [tutor_id], references: [tutor_id])
  sesi       Sesi[]

  @@map("jadwal")
}

model Sesi {
  sesi_id       String   @id @db.VarChar(20) // Contoh: SE001
  jadwal_id     String?  @db.VarChar(20)     // Null jika sesi luar jadwal
  siswa_id      String   @db.VarChar(20)
  tutor_id      String   @db.VarChar(20)
  tanggal       DateTime @db.Date            // YYYY-MM-DD
  status        String   @db.VarChar(20)     // Hadir | Izin | Libur
  tarif_dipakai Int                          // Disalin dari siswa.tarif saat dicatat
  catatan       String?  @db.Text
  created_at    DateTime @default(now())

  jadwal        Jadwal?  @relation(fields: [jadwal_id], references: [jadwal_id])
  siswa         Siswa    @relation(fields: [siswa_id], references: [siswa_id])
  tutor         Tutor    @relation(fields: [tutor_id], references: [tutor_id])

  @@index([tanggal])
  @@index([tutor_id, tanggal])
  @@map("sesi")
}

model Pembayaran {
  bayar_id      String   @id @db.VarChar(20) // Contoh: B001
  siswa_id      String   @db.VarChar(20)
  periode       String   @db.VarChar(20)     // Bulanan | Harian
  nominal       Int
  tanggal_bayar DateTime @db.Date            // YYYY-MM-DD
  metode        String   @db.VarChar(20)     // Transfer | Cash
  dicatat_oleh  String   @db.VarChar(30)     // tutor_id atau 'admin'
  catatan       String?  @db.Text
  created_at    DateTime @default(now())

  siswa         Siswa    @relation(fields: [siswa_id], references: [siswa_id])

  @@index([tanggal_bayar])
  @@index([siswa_id, tanggal_bayar])
  @@map("pembayaran")
}

model AiSummaryHistory {
  id               String   @id @default(uuid())
  periode_bulan    String   @db.VarChar(7)   // Format YYYY-MM, misal "2026-11"
  filter_tutor_id  String?  @db.VarChar(20)  // Null jika semua tutor
  total_pemasukan  Int
  sesi_hadir       Int
  murid_aktif      Int      @default(0)
  top_kategori     String?  @db.VarChar(50)
  tagihan_pending  Int      @default(0)
  summary_text     String   @db.Text
  provider_status  String   @db.VarChar(20)  // "success" | "fallback" | "mock"
  data_fingerprint String   @db.VarChar(100) // Deteksi perubahan data (anti-spam klik)
  created_at       DateTime @default(now())

  @@index([periode_bulan, created_at(sort: Desc)])
  @@map("ai_summary_history")
}
```

> **Strategi Seeding Data Sintetis DS (`backend/prisma/seed.js`):**  
> Skrip `seed.js` membaca 6 file CSV dari tim DS (`tutor.csv`, `siswa.csv`, `tarif.csv`, `jadwal.csv`, `sesi.csv`, `pembayaran.csv`) secara berurutan agar menjaga integritas *Foreign Key*. Apabila CSV final belum tersedia saat pengembangan awal, `seed.js` wajib menyertakan **mode generator sintetis bawaan** (8 tutor, 30 siswa contoh, jadwal, sesi 2 bulan, pembayaran, serta 3 kasus anomali sengaja) agar Frontend & Backend bisa langsung diuji tanpa hambatan.

---

## 5. Kontrak REST API (`/api/v1`)

Seluruh endpoint Backend Express mematuhi konvensi `/api/v1/<resource>` dengan struktur JSON respons sukses dan error yang konsisten.

### Standar Envelope JSON
```json
// Response Sukses (200 OK / 201 Created)
{
  "status": "success",
  "message": "Data berhasil disimpan",
  "data": {},
  "meta": { "page": 1, "limit": 20, "total": 100 }
}

// Response Error Validasi Joi (400 Bad Request)
{
  "status": "error",
  "code": "VALIDATION_ERROR",
  "message": "Input tidak valid. Periksa kembali field yang ditandai.",
  "errors": [
    { "field": "nominal", "message": "Nominal pembayaran harus berupa angka positif minimal Rp 1.000" }
  ]
}
```

### 5.1 Daftar Endpoint Backend Express

| Modul | Method & Endpoint | Fungsi Utama & Logika Backend |
| :--- | :--- | :--- |
| **Health** | `GET /api/v1/health` | Cek status Express, koneksi PostgreSQL, dan konfigurasi URL AE. |
| **Dashboard (DS)** | `GET /api/v1/dashboard/summary` | Query: `?bulan=2026-11&tutor_id=&jenis_les=&area=`. Mengembalikan 4 KPI, grafik W1–W4, grafik Sen–Min, breakdown tutor/jenis/lokasi, dan ringkasan peringatan anomali. |
| **Dashboard (DS)** | `GET /api/v1/dashboard/alerts` | Daftar lengkap anomali terdeteksi: pembayaran ganda di bulan sama, jadwal tanpa record absensi, dan nominal di luar rentang tarif normal. |
| **Absensi** | `GET /api/v1/absensi/today` | Query: `?tanggal=2026-11-03&tutor_id=`. JOIN jadwal hari Indonesia + siswa + tutor + status sesi jika sudah terabsen. |
| **Absensi** | `POST /api/v1/absensi` | Simpan absensi satuan atau *bulk* array (`Simpan Semua Sekaligus`) via `prisma.$transaction`. Menyalin `siswa.tarif` ke `tarif_dipakai`. |
| **Absensi** | `POST /api/v1/absensi/extra` | Menyimpan sesi tambahan di luar jadwal rutin (`jadwal_id = null`). |
| **Pembayaran** | `GET /api/v1/pembayaran/calculate` | Query: `?siswa_id=S012&periode=Bulanan&bulan=2026-11`. Auto-hitung nominal (`sesi Hadir x tarif siswa` untuk Bulanan; `1 x tarif` untuk Harian). |
| **Pembayaran** | `POST /api/v1/pembayaran` | Validasi Joi dan simpan transaksi pembayaran baru ke tabel `pembayaran`. |
| **Riwayat** | `GET /api/v1/riwayat/sesi` <br> `GET /api/v1/riwayat/pembayaran` | Tabel riwayat dengan filter (`start_date`, `end_date`, `tutor_id`, `jenis_les`, `status`/`metode`, `search`) dan paginasi. |
| **Riwayat** | `GET /api/v1/riwayat/export` | Query: `?type=sesi\|pembayaran` + filter aktif. Mengembalikan *stream* file `text/csv`. |
| **Master Data** | `CRUD /api/v1/tutors`, `/siswa`, `/tarif`, `/jadwal` | Kelola data master dengan generator kode otomatis dan *soft-deactivate* (`Aktif`/`Nonaktif`). |
| **AI Proxy (AE)** | `POST /api/v1/ai/predict-fee` | Validasi Joi $\rightarrow$ Proxy Axios ke `POST {AE_API_URL}/predict-fee` $\rightarrow$ Kembalikan rekomendasi tarif & simulasi paket 8x/12x. |
| **AI Proxy (AE)** | `POST /api/v1/ai/summary` | Hitung agregat DB $\rightarrow$ Cek cache `data_fingerprint` $\rightarrow$ Jika berubah, panggil `POST {AE_API_URL}/ai-summary` $\rightarrow$ **Simpan ke `ai_summary_history`** $\rightarrow$ Return JSON. |
| **AI Proxy (AE)** | `GET /api/v1/ai/summary/history` | Ambil riwayat hasil ringkasan Gen AI dari tabel `ai_summary_history` (urut terbaru) untuk Modal Riwayat AI. |

### 5.2 Kontrak Integrasi Backend Express $\leftrightarrow$ FastAPI Tim AE

1. **`POST {AE_API_URL}/predict-fee`**
   ```json
   // Request dari Express ke AE
   {
     "jenis_les": "Mapel",
     "lokasi_les": "Rumah",
     "wilayah": "Jagalempeni",
     "durasi_menit": 60,
     "jarak_km": 6.0
   }

   // Response dari AE (200 OK)
   {
     "status": "success",
     "area_kategori": "Luar",
     "recommended_fee": 35000,
     "range_min": 30000,
     "range_max": 40000,
     "paket_8x": 280000,
     "paket_12x": 420000,
     "currency": "IDR",
     "explanation": "Estimasi tarif standar untuk Mapel privat ke rumah (Luar Tegalglagah, 60 menit, ~6.0 km)."
   }
   ```

2. **`POST {AE_API_URL}/ai-summary`** *(Field selain `total_pemasukan` dan `sesi_hadir` bersifat opsional)*
   ```json
   // Request dari Express ke AE
   {
     "total_pemasukan": 32615000,
     "sesi_hadir": 2150,
     "murid_aktif": 115,
     "top_kategori": "Calistung",
     "tagihan_pending": 5
   }

   // Response dari AE (200 OK)
   {
     "status": "success",
     "summary_text": "Halo Mbak Nella, operasional Guru Privat berjalan baik dengan 2.150 sesi terlaksana dan pemasukan tercatat Rp 32.615.000. Program Calistung paling diminati, serta terdapat 5 catatan pembayaran yang perlu ditinjau."
   }
   ```

> **Flag Pengembangan Paralel (`AI_MOCK_MODE`):**  
> Sebelum tim AE menyelesaikan deployment ke Hugging Face Spaces, Backend Express menyediakan flag `AI_MOCK_MODE=true` di `.env`. Saat aktif, `ai.service.js` mengembalikan respons dummy identik dengan kontrak JSON di atas dan tetap menyimpannya ke `ai_summary_history`. Ketika URL publik AE tersedia, cukup ubah `AI_MOCK_MODE=false` dan isi `AE_API_BASE_URL` tanpa mengubah kode Frontend sedikit pun.

### 5.3 Contoh Schema Validation Joi (Backend)

```javascript
// backend/src/validators/pembayaran.validator.js
const Joi = require('joi');

const createPembayaranSchema = Joi.object({
  siswa_id: Joi.string().trim().required().messages({
    'any.required': 'Siswa wajib dipilih.'
  }),
  periode: Joi.string().valid('Bulanan', 'Harian').required(),
  nominal: Joi.number().integer().min(1000).max(10000000).required().messages({
    'number.base': 'Nominal harus berupa angka.',
    'number.min': 'Nominal minimal Rp 1.000.'
  }),
  tanggal_bayar: Joi.string().pattern(/^\d{4}-\d{2}-\d{2}$/).required(),
  metode: Joi.string().valid('Transfer', 'Cash').required(),
  dicatat_oleh: Joi.string().trim().min(2).required(),
  catatan: Joi.string().allow('', null).max(500).optional()
});

// backend/src/validators/ai.validator.js
const predictFeeSchema = Joi.object({
  jenis_les: Joi.string().valid('Calistung', 'Mapel').required(),
  lokasi_les: Joi.string().valid('Tempat', 'Rumah').required(),
  wilayah: Joi.string().trim().min(2).max(100).required(),
  durasi_menit: Joi.number().integer().valid(30, 45, 60, 90).required(),
  jarak_km: Joi.number().min(0).max(50).optional().allow(null)
});
```

---

## 6. Desain UI/UX, Wireframe & Keputusan Desain

### 6.1 Keputusan Desain (Design Decisions)
* **Mobile-First (< 768px):** Prioritas utama operasional Founder & Tutor di lapangan. Layout 1 kolom (*single-column*), target sentuh tombol minimal `44px`, dan **Bottom Navigation Bar** berisi 5 menu inti (`Dashboard`, `Absen`, `Bayar`, `Tarif`, `Lainnya`).
* **Desktop Landscape ($\ge$ 1024px):** Mode rekap administrasi dengan **Sidebar Kiri tetap selebar 220px** (Dashboard, Absensi, Pembayaran, Riwayat, Estimasi Tarif, Master Data > Tutor/Siswa/Tarif/Jadwal) dan area konten di sisi kanan.
* **Tipografi & Palet Warna:** Menggunakan font `Inter` / `Plus Jakarta Sans` dengan `font-variant-numeric: tabular-nums` agar nominal Rupiah rata vertikal. Warna utama Indigo/Blue (`#1E40AF`), Emerald (`#059669`) untuk status `Hadir` & tren positif, Amber (`#D97706`) untuk `Izin` & Peringatan Anomali, serta Slate kontras tinggi untuk keterbacaan di luar ruangan.
* **Mockup Sebelum Pengembangan:** Mockup antarmuka (*low/mid-fidelity*) untuk 5 layar utama wajib disusun sebelum tahap implementasi komponen React dimulai.

### 6.2 Spesifikasi Fitur per Halaman
* **A. Halaman Dashboard (`/`):**
  * Topbar: Judul, pemilih bulan (`YYYY-MM`), dan Filter Bar (`Tutor`, `Jenis Les`, `Area`).
  * **Row 0 — Kartu Ringkasan Bisnis AI** (paling atas di HP): State awal (`Buat Ringkasan AI Sekarang`), state aktif *cached* (`Ringkasan sudah terbaru` dengan tombol *disabled* sampai data berubah), dan tombol `Lihat Riwayat AI` (modal log `ai_summary_history`).
  * **Row 1 — 4 KPI Cards:** Pemasukan Bulan Ini (+ delta % vs bulan lalu), Estimasi Pemasukan (+ selisih), Les Terlaksana, dan Murid Minggu Ini.
  * **Row 2 — Grafik (Recharts):** Vertical Bar Chart *Pemasukan per Minggu* (`W1`–`W4`) & Horizontal Bar Chart *Jumlah Les per Hari* (`Sen`–`Min`).
  * **Row 3 — Breakdown:** Progress bar Pemasukan per Tutor, Calistung vs Mapel, serta Di Tempat vs Privat Rumah.
  * **Row 4 — Kotak Peringatan (`Perlu Dicek`):** Maksimal 5 anomali teratas + tautan `Lihat Semua`.
  * **Row 5 — Shortcut Aksi Cepat:** Tombol `Catat Absensi Hari Ini` dan `Catat Pembayaran Baru`.
* **B. Halaman Absensi Hari Ini (`/absensi`):** Date picker (default hari ini), filter Tutor, tombol `+ Tambah Sesi` (modal sesi luar jadwal), daftar kartu sesi dengan status `Hadir` | `Izin` | `Libur`, dan *sticky action bar* `Simpan Semua Sekaligus`.
* **C. Halaman Catat Pembayaran (`/pembayaran`):** Dropdown pencarian siswa (`S012 - Adit | Calistung | Rp 15.000`), pilihan Periode (`Bulanan`/`Harian`), Tanggal/Bulan bayar, input Nominal (Rp) *auto-fill* dari `/api/v1/pembayaran/calculate` (tetap bisa diedit manual), metode bayar (`Transfer`/`Cash`), dan catatan opsional.
* **D. Halaman Riwayat (`/riwayat`) & Master Data (`/master/*`):** 2 Tab Riwayat (`Sesi/Absensi` & `Pembayaran`), filter, paginasi, tampilan adaptif, dan **Export CSV**. Master Data mencakup CRUD Tutor, Siswa, Tarif, dan Jadwal dengan *soft-deactivate* (`Aktif`/`Nonaktif`).
* **E. Menu Mandiri: Estimasi Tarif Les (`/estimasi-tarif`) — Aturan Conditional UI Ketat:**

| Kondisi Pilihan User | Perilaku Antarmuka (UI) | Nilai Otomatis Dikirim ke Backend |
| :--- | :--- | :--- |
| `lokasi_les === 'Tempat'` | Sembunyikan dropdown **Wilayah** & **Perkiraan Waktu Tempuh**. | `wilayah: "Tegalglagah"`, `jarak_km: 0.0` |
| `lokasi_les === 'Rumah'` & `wilayah === 'Tegalglagah'` | Sembunyikan dropdown **Perkiraan Waktu Tempuh** (tarif tetap). | `jarak_km: 1.5` |
| `jenis_les === 'Calistung'` | Dropdown Durasi hanya menampilkan **30 Menit** dan **45 Menit**. | `durasi_menit: 30 \| 45` |
| `jenis_les === 'Mapel'` | Dropdown Durasi hanya menampilkan **45, 60, dan 90 Menit**. | `durasi_menit: 45 \| 60 \| 90` |
| Hasil API `range_min === range_max` | Sembunyikan baris *"Kisaran Wajar"*; tampilkan Tarif Tetap Standar + paket 8x & 12x. | Menampilkan tarif *fixed* sesuai `tarif.csv` |

**Pemetaan Dropdown Waktu Tempuh (Ramah HP) ke `jarak_km`:**
* `Dekat (<= 10 menit)` $\rightarrow$ `2.0` km
* `Sedang (10–20 menit)` $\rightarrow$ `4.5` km
* `Jauh (20–30 menit)` $\rightarrow$ `7.5` km
* `Sangat Jauh (> 30 menit)` $\rightarrow$ `12.0` km *(memicu guardrail tarif maksimal + catatan ongkos transport)*

**Opsi Wilayah:** `Tegalglagah`, `Slatri`, `Petunjungan`, `Sitanggal`, `Jagalempeni`, `Karangsari`, dan `Wilayah Lainnya` *(memunculkan input teks nama desa baru)*.

---

## 7. Keandalan & Strategi Error Handling

1. **Validasi Input Berlapis:** Validasi instan di Frontend dipadukan dengan validasi wajib **Joi** di Backend Express sebelum menyentuh database. Pelanggaran mengembalikan HTTP `400` dengan daftar pesan spesifik per field.
2. **Resilience & Fallback Layanan AI:** Klien Axios di Backend menuju FastAPI AE diset dengan `timeout: 12000` (12 detik) untuk mengakomodasi *cold-start* Hugging Face Spaces CPU Basic.
   * Pada `/api/v1/ai/summary`: jika API AE timeout/gagal/habis kuota, Backend tidak *crash* melainkan langsung menyusun ringkasan *rule-based* dari agregat database, menyimpannya ke `ai_summary_history` (`provider_status = "fallback"`), dan mengembalikan HTTP `200` dengan label mode cadangan.
   * Pada `/api/v1/ai/predict-fee`: kegagalan layanan mengembalikan HTTP `503` dengan pesan ramah yang menyarankan tunggu 10 detik atau merujuk Master Tarif.
3. **Integritas Transaksi Database:** Penyimpanan massal (`Simpan Semua Sekaligus`) dibungkus dalam `prisma.$transaction()` agar atomik.

---

## 8. Panduan Penggunaan Aplikasi (User Guide)

1. **Mencatat Absensi Harian (Tutor / Admin):** Buka aplikasi di browser HP $\rightarrow$ ketuk **Absen** $\rightarrow$ filter nama Tutor bila perlu $\rightarrow$ ketuk status `Hadir`, `Izin`, atau `Libur` $\rightarrow$ ketuk **Simpan Semua Sekaligus**. Untuk les di luar jadwal rutin, ketuk **+ Tambah Sesi**.
2. **Mencatat Pembayaran Les:** Ketuk **Bayar** $\rightarrow$ pilih siswa $\rightarrow$ pilih periode `Bulanan` atau `Harian` $\rightarrow$ periksa nominal *auto-fill* (ubah manual bila perlu) $\rightarrow$ pilih metode `Transfer` atau `Cash` $\rightarrow$ ketuk **Simpan Pembayaran**.
3. **Monitoring Keuangan & Ringkasan AI (Founder):** Buka **Dashboard** $\rightarrow$ pilih bulan $\rightarrow$ ketuk **Buat Ringkasan AI Sekarang** pada kartu teratas $\rightarrow$ ketuk **Lihat Riwayat AI** untuk melihat log sebelumnya $\rightarrow$ pantau 4 KPI, grafik, dan kotak **Perlu Dicek**.
4. **Mengecek Estimasi Tarif Les Baru:** Buka menu **Tarif** (`Estimasi Tarif`) $\rightarrow$ pilih Jenis Les, Lokasi, Wilayah, Durasi, dan Waktu Tempuh $\rightarrow$ ketuk **Hitung Estimasi Tarif** untuk melihat saran tarif per pertemuan serta simulasi paket 8x dan 12x pertemuan.

---

## 9. Panduan Eksekusi Bertahap untuk AI Coding Agent

### 9.1 Environment Variables Wajib
```env
# backend/.env.example
PORT=5000
NODE_ENV=development
DATABASE_URL="postgresql://user:password@host/guru_privat?sslmode=require"
FRONTEND_ORIGIN="http://localhost:5173"
AE_API_BASE_URL="https://<username>-<space-name>.hf.space"
AI_MOCK_MODE=true

# frontend/.env.example
VITE_API_BASE_URL="http://localhost:5000/api/v1"
```

### 9.2 Urutan Milestone & Prompt Sequence untuk Agent

| Fase | Target Deliverable | Instruksi Singkat ke Coding Agent |
| :--- | :--- | :--- |
| **Fase 0: Fondasi & Mockup** | Repo Git, wireframe 5 layar, inisialisasi `/frontend` & `/backend`. | Inisialisasi proyek *decoupled* sesuai struktur folder Bagian 3 PRD. Setup Express, Joi, Prisma, Axios, CORS, Helmet, serta Vite + React + Tailwind + React Router. |
| **Fase 1: Database & Seed** | 7 tabel PostgreSQL aktif dan terisi data sintetis + anomali uji. | Buat `prisma/schema.prisma` persis sesuai Bagian 4 PRD. Buat `prisma/seed.js` yang membaca CSV DS di `backend/data/` atau *generate* data dummy realistis jika CSV belum tersedia. |
| **Fase 2: Backend CRUD & Joi** | Endpoint `/master/*`, `/absensi/*`, `/pembayaran/*`, `/riwayat/*` + Export CSV tervalidasi Joi. | Implementasikan routes, validators (Joi), controllers, dan services untuk Master Data, Absensi (single + bulk + extra), Pembayaran (*auto-calculate*), dan Riwayat + Export CSV sesuai Bagian 5. |
| **Fase 3: Dashboard DS & AI Proxy** | Endpoint `/dashboard/summary`, `/alerts`, `/ai/predict-fee`, `/ai/summary`, `/ai/summary/history` aktif. | Implementasikan 8 query agregasi dashboard & deteksi anomali. Bangun `ai.service.js` via Axios ke `AE_API_BASE_URL` dengan `AI_MOCK_MODE=true`, cache `data_fingerprint`, logging wajib ke `ai_summary_history`, dan *fallback rule-based*. |
| **Fase 4: Frontend Layout & Transaksi** | `AppLayout` responsif + halaman Absensi, Pembayaran, Riwayat, Master Data terhubung Axios. | Bangun Sidebar Desktop + BottomNav Mobile serta halaman transaksi & Master Data sesuai Bagian 6. Semua *networking call* lewat `src/api/axiosClient.js` dengan state *loading*, *empty*, dan *error toast*. |
| **Fase 5: Dashboard DS & Menu AE** | Dashboard lengkap (Recharts + `AiSummaryCard` + Modal Riwayat) + Menu Estimasi Tarif. | Bangun `DashboardPage` dengan Recharts, `AiSummaryCard` (termasuk state *cached* & modal riwayat DB), serta `EstimasiTarifPage` yang menerapkan seluruh aturan Conditional UI & konversi menit-ke-km pada Bagian 6.2E. |
| **Fase 6: Integrasi Live & Deploy** | `AI_MOCK_MODE=false`, import CSV final DS, UAT, dan deploy *free tier*. | Sinkronkan URL Hugging Face Spaces AE, jalankan skenario pengujian Bagian 10, lalu deploy DB (Neon/Supabase), Backend (Render), dan Frontend (Netlify/Cloudflare Pages). |

### 9.3 Aturan Penjaga (Agent Guardrails)
1. **Dilarang mengubah nama tabel atau nama kolom** pada 6 tabel inti milik DS (`tutor`, `siswa`, `tarif`, `jadwal`, `sesi`, `pembayaran`).
2. **Dilarang memanggil URL Hugging Face Spaces atau API LLM langsung dari folder `/frontend`**; semua akses AI wajib lewat `/api/v1/ai/*` di Express.
3. **Setiap endpoint `POST` dan `PUT` di Backend wajib melewati middleware validasi Joi** sebelum mencapai controller.
4. **Setiap pemanggilan `/api/v1/ai/summary`** (baik sukses maupun *fallback*/*mock*) wajib menyimpan catatan ke tabel `ai_summary_history`.
5. **Seluruh label UI, nama hari (`Senin`–`Minggu`), format mata uang (`Rp`), dan pesan error** wajib berbahasa Indonesia yang santun dan ringkas.

---

## 10. Rencana Pengujian & Checklist Deployment

### 10.1 Skenario Pengujian Wajib (Positif & Negatif)

| Fitur Diuji | Skenario Pengujian | Hasil yang Diharapkan |
| :--- | :--- | :--- |
| **Presensi Harian** | Pilih 3 siswa jadwal hari ini, centang `Hadir`, klik Simpan Semua. Ulangi dengan 1 siswa tanpa status. | 3 data tersimpan di tabel `sesi` dengan `tarif_dipakai` sesuai `siswa.tarif` + notifikasi sukses. Input tanpa status ditolak Joi (`400`) dengan pesan jelas. |
| **Pembayaran Les** | Catat pembayaran siswa `S012`, periode `Bulanan`, metode `Cash`. Uji juga nominal kosong atau teks `'abc'`. | Transaksi tersimpan dan tampil di Riwayat. Input kosong/non-angka ditolak validasi form & Joi (`400`). |
| **Dashboard & Anomali** | Input 1 absensi `Hadir` & 1 pembayaran baru, lalu buka Dashboard pada viewport HP (`390px`). | KPI Pemasukan & Les Terlaksana terupdate *real-time*; grafik responsif tanpa terpotong; anomali pembayaran ganda muncul di kotak `Perlu Dicek`. |
| **Estimasi Tarif (AE)** | Uji kombinasi `Calistung + Tempat` (cek Wilayah & Jarak tersembunyi, durasi hanya 30/45) dan `Mapel + Rumah + Jagalempeni + 60 mnt`. | Request mengalir Frontend $\rightarrow$ Express $\rightarrow$ FastAPI AE dan menampilkan saran tarif + simulasi paket 8x/12x secara akurat. |
| **AI Summary & Riwayat** | Klik `Buat Ringkasan AI Sekarang`, periksa tabel `ai_summary_history`. Lalu uji saat URL AE dimatikan/invalid. | Ringkasan tampil, tombol berubah status *cached*, dan log tersimpan di DB. Saat AE mati, sistem mengembalikan teks *fallback* (`200`) tanpa *crash* dan mencatat status `'fallback'`. |

### 10.2 Checklist Deployment Free Tier
* **Database (Neon / Supabase):** Buat instance PostgreSQL *free tier*, salin `DATABASE_URL`, lalu jalankan `npx prisma migrate deploy` dan `npx prisma db seed`.
* **Backend Express (Render Free Web Service):** Hubungkan repositori GitHub, set **Root Directory** ke `backend`, **Build Command** `npm install && npx prisma generate`, **Start Command** `npm start`, dan lengkapi seluruh *environment variables* (termasuk `AE_API_BASE_URL` dan `FRONTEND_ORIGIN`).
* **Frontend Vite (Netlify / Cloudflare Pages):** Hubungkan repositori GitHub, set **Root Directory** ke `frontend`, **Build Command** `npm run build`, **Output Directory** `dist`, tambahkan `VITE_API_BASE_URL`, serta file `public/_redirects` (`/* /index.html 200`) untuk SPA routing.
* **Persiapan Pra-Demo UAT:** Buka URL Backend Render dan URL Hugging Face Spaces AE minimal 5 menit sebelum sesi demonstrasi UAT bersama Founder UMKM agar layanan *free tier* bangun dari status *sleep/cold-start*.