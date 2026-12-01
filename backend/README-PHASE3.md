# Fase 3 — Dashboard Data Science & AI Proxy

## Endpoint
- `GET /api/v1/dashboard/summary?bulan=YYYY-MM&tutor_id=&jenis_les=&area=`
- `GET /api/v1/dashboard/alerts?bulan=YYYY-MM&tutor_id=`
- `POST /api/v1/ai/predict-fee`
- `POST /api/v1/ai/summary`
- `GET /api/v1/ai/summary/history?periode_bulan=YYYY-MM&tutor_id=&page=1&limit=10`

## AI mode
`AI_MOCK_MODE=true` (default) uses database-backed mock tariff lookup and deterministic mock summary. Summary records are still written to `ai_summary_history`.

Set `AI_MOCK_MODE=false` and configure `AE_API_BASE_URL` to call the AE FastAPI service. Calls use Axios with a 12-second timeout. Summary failures use a rule-based fallback and are logged with `provider_status=fallback`; fee prediction failures return HTTP 503.

## Summary request
```json
{ "periode_bulan": "2026-11", "tutor_id": null }
```

## Fee prediction request
```json
{
  "jenis_les": "Mapel",
  "lokasi_les": "Rumah",
  "wilayah": "Jagalempeni",
  "durasi_menit": 60,
  "jarak_km": 6.0
}
```

## Catatan definisi metrik
- `pemasukan_bulan_ini`: total nominal pembayaran pada bulan terpilih.
- `estimasi_pemasukan`: total tarif dari sesi berstatus `Hadir` pada bulan terpilih.
- `murid_minggu_ini`: siswa unik yang memiliki sesi hadir dalam tujuh hari terakhir pada bulan terpilih.
- `tagihan_pending`: siswa aktif yang belum memiliki transaksi pembayaran pada bulan terpilih. Ini merupakan indikator operasional sederhana, bukan ledger piutang.
- Peringatan jadwal tanpa absensi diperiksa untuk jadwal aktif yang tanggal berulangnya sudah lewat sampai hari ini.

## Menjalankan
```bash
npm install
npx prisma generate
npm run dev
```
Pastikan migrasi Fase 1 sudah diterapkan dan tabel `ai_summary_history` tersedia.
