# Fase 5 — Dashboard & Menu AI Engineer

## Implementasi
- `AiSummaryCard`: membuat ringkasan melalui `POST /api/v1/ai/summary`, menampilkan status mock/success/fallback/cached, dan membuka riwayat melalui `GET /api/v1/ai/summary/history`.
- Dashboard menempatkan kartu ringkasan AI di bagian atas dan mengirim periode serta filter tutor.
- `EstimasiTarifPage`: form conditional UI untuk Calistung/Mapel, Tempat/Rumah, wilayah, durasi, waktu tempuh, estimasi tarif, kisaran wajar, dan paket 8x/12x.
- Semua komunikasi tetap melalui Axios Express (`VITE_API_BASE_URL`), tidak ada request langsung dari frontend ke FastAPI.

## Menjalankan
1. Jalankan backend dan database sesuai README fase sebelumnya.
2. Pastikan `AI_MOCK_MODE=true` selama API AE belum tersedia.
3. Di `frontend`, jalankan `npm install` lalu `npm run dev`.
4. Buka menu Dashboard untuk Ringkasan AI atau menu Tarif untuk Estimasi Tarif.

## Catatan
- `Tempat` mengirim wilayah `Tegalglagah` dan jarak `0.0 km`.
- `Rumah` + `Tegalglagah` mengirim jarak `1.5 km`.
- Wilayah luar menggunakan pilihan jarak 2.0 / 4.5 / 7.5 / 12.0 km.
- Calistung hanya 30/45 menit; Mapel hanya 45/60/90 menit.
- Build produksi dan pengujian end-to-end memerlukan instalasi dependencies serta koneksi PostgreSQL.
