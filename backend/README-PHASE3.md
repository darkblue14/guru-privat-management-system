# Fase 3 — Dashboard Data Science & AI Proxy

## Endpoint
- `GET /api/v1/dashboard/summary?bulan=YYYY-MM&tutor_id=&jenis_les=&area=`
- `GET /api/v1/dashboard/alerts?bulan=YYYY-MM&tutor_id=&jenis_les=&area=`
- `POST /api/v1/ai/predict-fee`
- `POST /api/v1/ai/summary`
- `GET /api/v1/ai/summary/history?periode_bulan=YYYY-MM&tutor_id=&page=1&limit=10`

## AI mode
`AI_MOCK_MODE=true` (default) uses database-backed mock tariff lookup and deterministic mock summary. Set `AI_API_SECRET` only in `backend/.env` and configure the same secret in the AE service. It is sent server-to-server as `X-API-Key`.

After receiving the API key from the AE team, set these values in `backend/.env` (do not put the key in frontend configuration):
```env
AE_API_BASE_URL="https://guru-privat-ai-service.vercel.app"
AI_API_SECRET="paste-the-key-provided-by-AE-here"
AI_MOCK_MODE=false
```

The backend sends the key in the `X-API-Key` header. Calls use Axios with a 30-second timeout. Summary failures use a rule-based fallback and are logged with `provider_status=fallback`; fee prediction failures return a user-friendly HTTP 503, except AE validation errors which return HTTP 422.

## Summary request
```json
{ "periode_bulan": "2026-11", "tutor_id": null }
```

## Fee prediction request
```json
{
  "jenis_les": "Mapel",
  "lokasi_les": "Rumah",
  "durasi_menit": 60,
  "jarak_km": 5.5
}
```

Only these four fields are sent to AE. For `Tempat`, use a duration of 30 minutes for Calistung or 60 minutes for Mapel and set distance to 0. For `Rumah`, distance must be greater than 0 and no more than 20 km.

## Catatan definisi metrik
- `pemasukan_bulan_ini`: total nominal pembayaran pada bulan terpilih.
- `estimasi_pemasukan`: total tarif dari sesi berstatus `Hadir` pada bulan terpilih.
- `murid_minggu_ini`: siswa unik yang memiliki sesi hadir pada minggu ISO terakhir dengan sesi hadir dalam bulan terpilih.
- `breakdown.per_area`: pemasukan aktual per area; `breakdown.per_kehadiran` dan `breakdown.per_slot_waktu` menyajikan jumlah sesi untuk insight EDA.
- `peringatan`: maksimal lima peringatan, dengan `warning` sebelum `info`; jumlah total tersedia pada `meta.total_peringatan`.
- `tagihan_pending`: siswa aktif yang belum memiliki transaksi pembayaran pada bulan terpilih. Ini merupakan indikator operasional sederhana, bukan ledger piutang.
- Peringatan jadwal tanpa absensi diperiksa untuk jadwal aktif yang tanggal berulangnya sudah lewat sampai hari ini.

## Menjalankan
```bash
npm install
npx prisma generate
npm run dev
```
Pastikan migrasi Fase 1 sudah diterapkan dan tabel `ai_summary_history` tersedia.
