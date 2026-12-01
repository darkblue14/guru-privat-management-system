# Fase 2 — Backend CRUD & Joi

Semua endpoint memakai prefix `/api/v1` dan envelope JSON PRD.

## Master Data
- `GET/POST /api/v1/tutors`
- `PUT /api/v1/tutors/:id`, `PATCH .../:id/deactivate`
- Pola sama untuk `/siswa`, `/tarif`, dan `/jadwal`. Soft deactivate dapat dipanggil melalui `DELETE /:id` atau `PATCH /:id/deactivate`.
- Pagination: `?page=1&limit=20&search=`. Soft deactivate tersedia untuk tutor, siswa, jadwal. Tarif tidak memiliki kolom status di skema PRD sehingga endpoint deactivate mengembalikan 400.

## Absensi
- `GET /api/v1/absensi/today? tanggal=YYYY-MM-DD&tutor_id=T001`
- `POST /api/v1/absensi` menerima satu objek atau array; array disimpan atomik dengan `$transaction`.
- `POST /api/v1/absensi/extra` menyimpan sesi di luar jadwal (`jadwal_id=null`).
- Status wajib: `Hadir`, `Izin`, `Libur`. `tarif_dipakai` disalin dari `siswa.tarif`.

## Pembayaran
- `GET /api/v1/pembayaran/calculate?siswa_id=S001&periode=Bulanan&bulan=YYYY-MM`
- `POST /api/v1/pembayaran` dengan field sesuai validator PRD.

## Riwayat
- `GET /api/v1/riwayat/sesi` dan `/pembayaran` mendukung `page`, `limit`, `mulai`, `selesai`, `tutor_id`, `jenis_les`, `status`/`metode`, `search`, dan `periode`.
- `GET /api/v1/riwayat/export?type=sesi|pembayaran` mengunduh CSV dengan filter yang sama.

## Catatan
- `PUT` dan `POST` melewati Joi sebelum controller.
- Untuk `tarif`, skema PRD tidak memiliki status sehingga tidak dilakukan soft-delete yang mengubah struktur.
- Jalankan `npm install`, `npx prisma generate`, migrasi, dan seed sesuai README root. Database harus tersedia untuk pengujian integrasi penuh.
