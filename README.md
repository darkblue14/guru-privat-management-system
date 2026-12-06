# Guru Privat — Sistem Manajemen & Pemantauan Keuangan

Aplikasi web fullstack yang dirancang untuk membantu bisnis bimbingan belajar privat dalam mengelola operasional harian, memantau kinerja keuangan, dan mengambil keputusan berdasarkan data.

Sistem ini mendukung pencatatan kehadiran siswa, pembayaran les, manajemen tutor dan siswa, dashboard keuangan, serta wawasan bisnis berbantuan AI.

> **Proyek:** Asah 2026 Capstone Project  
> **Tim:** A26-CS295  
> **Status Proyek:** Pengembangan & Integrasi MVP

---

## Gambaran Umum

Guru Privat merupakan platform manajemen dan pemantauan keuangan untuk bisnis bimbingan belajar privat. Aplikasi ini bertujuan menggantikan pencatatan yang sebelumnya dilakukan secara semi-manual dengan sistem terpusat untuk mengelola data operasional dan keuangan.

Aplikasi ini dirancang menggunakan arsitektur *decoupled*, yaitu memisahkan frontend, backend API, database PostgreSQL, dan layanan AI (*AI microservice*).

### Fitur Utama

- **Dashboard & Pemantauan Keuangan** — Menampilkan pendapatan bulanan, estimasi pendapatan, jumlah sesi les yang telah diselesaikan, aktivitas siswa mingguan, grafik, dan notifikasi operasional.
- **Pencatatan Kehadiran Harian** — Mencatat kehadiran siswa berdasarkan jadwal tutor, baik secara individu maupun sekaligus.
- **Manajemen Pembayaran** — Mencatat pembayaran les harian maupun bulanan dengan perhitungan nominal secara otomatis.
- **Riwayat & Laporan** — Melihat riwayat kehadiran dan pembayaran, menerapkan filter, serta mengekspor data ke format CSV.
- **Manajemen Data Master** — Mengelola data tutor, siswa, tarif les, dan jadwal.
- **Ringkasan Keuangan AI** — Menghasilkan ringkasan keuangan dan operasional dengan bantuan AI serta menyimpan riwayat ringkasan.
- **Estimasi Biaya Les** — Memperkirakan biaya les berdasarkan jenis les, lokasi, durasi, dan jarak perjalanan.

## Arsitektur Sistem

```text
                  PENGGUNA
                     |
                     v
          FRONTEND (React + Vite)
                     |
               REST API / Axios
                     |
                     v
          BACKEND (Express.js)
              /           \
             v             v
      PostgreSQL DB    AI Microservice
       (Prisma ORM)    (FastAPI - AE)
```

Frontend hanya berkomunikasi dengan backend Express. Seluruh permintaan ke layanan AI ditangani melalui endpoint proxy backend untuk menjaga kredensial layanan dan logika bisnis tetap berada di sisi server.

## Teknologi yang Digunakan

| Lapisan | Teknologi |
|---|---|
| Frontend | React 18, Vite, JavaScript |
| UI & Styling | Tailwind CSS, shadcn/ui, Lucide React |
| Routing | React Router |
| Visualisasi Data | Recharts |
| HTTP Client | Axios |
| Backend | Node.js 20, Express.js |
| Validasi | Joi |
| ORM | Prisma |
| Database | PostgreSQL (Supabase / Neon) |
| Layanan AI | FastAPI (Tim AI Engineer) |
| Version Control | Git & GitHub |

## Struktur Proyek

```text
guru-privat-management-system/
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── pages/
│   │   └── utils/
│   ├── .env.example
│   └── package.json
│
├── backend/
│   ├── prisma/
│   │   ├── migrations/
│   │   ├── schema.prisma
│   │   └── seed.js
│   ├── data/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middlewares/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── utils/
│   │   └── validators/
│   ├── .env.example
│   └── package.json
│
├── docs/
│   ├── screenshots/
│   └── architecture/
│
├── .gitignore
└── README.md
```

## Panduan Instalasi dan Penggunaan

### Persyaratan

Pastikan perangkat telah memiliki beberapa tools berikut:

- Node.js versi 20 atau lebih baru
- npm
- Git
- Database PostgreSQL (Supabase atau Neon)

### 1. Clone Repository

```bash
git clone https://github.com/darkblue14/guru-privat-management-system.git

cd guru-privat-management-system
```

### 2. Konfigurasi Backend

```bash
cd backend
npm install
```

Buat file `.env` berdasarkan `.env.example`:

```env
PORT=5000
NODE_ENV=development

DATABASE_URL="YOUR_POSTGRESQL_CONNECTION_STRING"

FRONTEND_ORIGIN="http://localhost:5173"

AE_API_BASE_URL="YOUR_FASTAPI_BASE_URL"
AI_MOCK_MODE=true
```

Generate Prisma Client:

```bash
npx prisma generate
```

Jalankan migrasi database ketika database sudah siap:

```bash
npx prisma migrate deploy
```

Jika skrip seeding sudah dikonfigurasi dan database telah siap, jalankan:

```bash
npx prisma db seed
```

Jalankan backend:

```bash
npm run dev
```

Backend API dapat diakses melalui:

```text
http://localhost:5000
```

### 3. Konfigurasi Frontend

Buka terminal baru:

```bash
cd frontend
npm install
```

Buat file `.env`:

```env
VITE_API_BASE_URL=http://localhost:5000/api/v1
```

Jalankan frontend:

```bash
npm run dev
```

Frontend dapat diakses melalui URL lokal yang ditampilkan oleh Vite, biasanya:

```text
http://localhost:5173
```

## Variabel Environment

### Backend

| Variabel | Deskripsi |
|---|---|
| `PORT` | Port yang digunakan oleh backend server |
| `NODE_ENV` | Lingkungan aplikasi |
| `DATABASE_URL` | Connection string PostgreSQL |
| `FRONTEND_ORIGIN` | Origin frontend yang diizinkan untuk CORS |
| `AE_API_BASE_URL` | URL dasar layanan AI FastAPI milik Tim AI Engineer |
| `AI_API_SECRET` | Kunci server-to-server untuk header `X-API-Key` ke layanan AI; simpan hanya di backend |
| `AI_MOCK_MODE` | Mengaktifkan respons AI tiruan selama pengembangan |

### Frontend

| Variabel | Deskripsi |
|---|---|
| `VITE_API_BASE_URL` | URL dasar Express API |

**Penting:** Jangan pernah mengunggah file `.env`, kredensial database, API key, atau informasi rahasia lainnya ke GitHub. Hanya unggah file `.env.example` yang berisi nilai placeholder.

## Gambaran Umum API

Seluruh endpoint backend menggunakan prefix `/api/v1`.

| Modul | Endpoint |
|---|---|
| Health Check | `GET /api/v1/health` |
| Dashboard | `GET /api/v1/dashboard/summary` |
| Notifikasi Dashboard | `GET /api/v1/dashboard/alerts` |
| Kehadiran | `/api/v1/absensi/*` |
| Pembayaran | `/api/v1/pembayaran/*` |
| Riwayat | `/api/v1/riwayat/*` |
| Data Master | `/api/v1/master/*` |
| Layanan AI | `/api/v1/ai/*` |

Untuk melihat spesifikasi endpoint secara lengkap, silakan merujuk pada definisi route yang terdapat di dalam backend.

## Integrasi AI

Aplikasi ini telah dipersiapkan untuk diintegrasikan dengan layanan *AI microservice* berbasis FastAPI yang dikembangkan oleh Tim AI Engineer.

Kemampuan AI yang direncanakan meliputi:

- Prediksi biaya les menggunakan Machine Learning.
- Pembuatan ringkasan keuangan dan operasional menggunakan Generative AI.
- Penyimpanan riwayat ringkasan AI ke dalam PostgreSQL.

Selama proses pengembangan, `AI_MOCK_MODE=true` memungkinkan aplikasi fullstack dikembangkan dan diuji tanpa harus terhubung dengan layanan AI secara langsung.

Seluruh permintaan ke layanan AI harus melalui backend Express, bukan langsung dari browser.

## Deployment

Arsitektur deployment yang direncanakan menggunakan layanan dengan paket gratis (*free tier*):

| Komponen | Platform |
|---|---|
| Frontend | Netlify / Cloudflare Pages |
| Backend | Render |
| Database | Supabase / Neon |
| AI Microservice | Hugging Face Spaces (dikelola oleh Tim AI Engineer) |

### Konfigurasi Deployment

**Frontend**

- Root Directory: `frontend`
- Build Command: `npm run build`
- Output Directory: `dist`
- Environment Variable: `VITE_API_BASE_URL`

**Backend**

- Root Directory: `backend`
- Build Command: `npm install && npx prisma generate`
- Start Command: `npm start`
- Konfigurasikan seluruh environment variable backend yang diperlukan melalui dashboard layanan hosting.

Sebelum melakukan deployment, pastikan migrasi database production sudah diterapkan dan origin frontend telah diizinkan dalam konfigurasi CORS backend.

## Status Pengembangan

- [x] Frontend dan backend berhasil dijalankan secara lokal.
- [x] Database PostgreSQL berhasil terhubung.
- [x] Build production frontend berhasil dibuat.
- [x] Pengujian local preview telah dilakukan.
- [x] Repository GitHub dan dokumentasi proyek telah disiapkan.
- [x] Deployment frontend ke production.
- [x] Deployment backend ke production.
- [ ] Integrasi langsung dengan AI microservice.
- [ ] Pengujian integrasi akhir dan UAT (*User Acceptance Testing*).

## Kontributor

**Tim A26-CS295 — Asah 2026 Capstone Project**

| Peran | Tanggung Jawab |
|---|---|
| Fullstack Developer | Pengembangan frontend, backend, dan integrasi database |
| Data Scientist | Persiapan data, analisis, dan wawasan dashboard |
| AI Engineer | Pengembangan model Machine Learning dan AI microservice berbasis Generative AI |

## Catatan

Proyek ini dikembangkan sebagai MVP (*Minimum Viable Product*) untuk Asah 2026 Capstone Project. Beberapa fitur AI mungkin masih menggunakan respons tiruan (*mock response*) selama proses integrasi dengan layanan AI yang sebenarnya masih berlangsung.

---

**Guru Privat** — Platform terpusat untuk pengelolaan operasional dan pemantauan keuangan bisnis bimbingan belajar privat.
