# Sistem Manajemen & Monitoring Keuangan Guru Privat

Implementasi MVP berdasarkan PRD Tim A26-CS295 — Asah 2026.

## Struktur
- `frontend/`: React 18, Vite, Tailwind CSS, React Router, Axios, Recharts.
- `backend/`: Node.js 20, Express, Joi, Prisma, PostgreSQL.

## Persiapan
1. Pastikan Node.js 20+ dan PostgreSQL tersedia.
2. Salin `backend/.env.example` menjadi `backend/.env`, lalu isi `DATABASE_URL`.
3. Salin `frontend/.env.example` menjadi `frontend/.env`.
4. Jalankan `npm install` di root, lalu `npm run install:all`.
5. Jalankan migrasi dan seed dari folder backend: `npx prisma migrate dev --name init` lalu `npx prisma db seed`.
6. Jalankan aplikasi dari root dengan `npm run dev`.

Frontend: http://localhost:5173  
Backend: http://localhost:5000  
Health check: http://localhost:5000/api/v1/health

AI masih menggunakan mock mode (`AI_MOCK_MODE=true`) sampai URL FastAPI tim AE tersedia.


## Fase 1 — Database & Seed

1. Salin `backend/.env.example` menjadi `backend/.env`, lalu isi `DATABASE_URL` PostgreSQL.
2. Instal dependency dari root: `npm run install:all`.
3. Generate Prisma Client: `npm run prisma:generate --prefix backend`.
4. Buat tabel di database: `npm run db:migrate --prefix backend -- --name init`.
5. Isi database: `npm run db:seed --prefix backend`.

Seed membaca enam CSV di `backend/data/` jika semuanya tersedia. Jika tidak, seed membuat dataset sintetis bawaan. Baca `backend/data/README.md` untuk header CSV. **Seed mengosongkan tabel aplikasi sebelum mengisi ulang; jangan jalankan pada database produksi yang berisi data penting.**


## Fase 5
Lihat `README-PHASE5.md` untuk Dashboard AI Summary dan Estimasi Tarif.
