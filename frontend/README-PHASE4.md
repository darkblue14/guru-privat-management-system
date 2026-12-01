# Fase 4 — Frontend Layout & Transaksi

## Implementasi
- AppLayout responsive: sidebar desktop 220px dan bottom navigation mobile dengan 5 menu inti.
- Absensi: daftar jadwal per tanggal, filter tutor, status Hadir/Izin/Libur, update absensi yang sudah ada, sesi tambahan, dan simpan batch.
- Pembayaran: pilihan siswa, periode Bulanan/Harian, kalkulasi nominal melalui API, nominal dapat diedit, metode Transfer/Cash, dan penyimpanan transaksi.
- Riwayat: tab sesi/pembayaran, filter, pagination, tampilan tabel desktop/kartu mobile, dan export CSV.
- Master Data: CRUD Tutor, Siswa, Tarif, dan Jadwal; soft-deactivate untuk entitas yang memiliki status/flag pada skema.
- Dashboard awal dihubungkan ke endpoint summary, breakdown, grafik, dan alerts.

## Menjalankan frontend
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Isi `VITE_API_BASE_URL` dengan URL Express, default `http://localhost:5000/api/v1`.

## Catatan integrasi
- Semua request melalui `src/api/axiosClient.js`.
- Estimasi Tarif dan fitur AI Summary UI lengkap tetap menjadi ruang lingkup Fase 5 sesuai PRD.
- CRUD Master Tarif tidak menyediakan nonaktif karena tabel `tarif` pada skema PRD tidak memiliki kolom status.
- Sebelum demo, jalankan migrasi/seed database dan pastikan Express aktif.
