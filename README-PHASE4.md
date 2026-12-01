# Guru Privat MVP — Fase 4

Fase 4 menambahkan implementasi frontend responsif dan halaman transaksi yang terhubung ke REST API Express.

Baca `frontend/README-PHASE4.md` untuk ringkasan modul dan cara menjalankan frontend. Dokumentasi backend Fase 2 dan Fase 3 tetap tersedia di folder `backend/`.

## Menjalankan aplikasi
1. Siapkan PostgreSQL dan isi `backend/.env` berdasarkan `.env.example`.
2. Jalankan `npm install` pada folder `backend`, lalu `npx prisma generate`, migrasi, dan seed.
3. Jalankan backend dengan `npm run dev` pada folder `backend`.
4. Isi `frontend/.env` berdasarkan `.env.example`, lalu jalankan `npm install` dan `npm run dev` pada folder `frontend`.

Frontend default mengakses `http://localhost:5000/api/v1`.
