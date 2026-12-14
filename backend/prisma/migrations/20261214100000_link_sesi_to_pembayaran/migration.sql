-- Pembayaran kini dibuat dari sesi yang dipilih (bukan lagi tipe Harian/Bulanan),
-- dan setiap sesi dapat menyimpan jenis_les, lokasi_les, serta tarif_dipakai sendiri.

-- 1) Tautkan sesi ke pembayaran (NULL = belum dibayar) + opsional jenis_les & lokasi_les per sesi
ALTER TABLE "sesi"
  ADD COLUMN "jenis_les" VARCHAR(30),
  ADD COLUMN "lokasi_les" VARCHAR(30),
  ADD COLUMN "bayar_id" VARCHAR(20);

ALTER TABLE "sesi"
  ADD CONSTRAINT "sesi_bayar_id_fkey"
  FOREIGN KEY ("bayar_id") REFERENCES "pembayaran"("bayar_id")
  ON DELETE SET NULL ON UPDATE CASCADE;

CREATE INDEX "sesi_bayar_id_idx" ON "sesi"("bayar_id");

-- 2) Kolom "periode" dipertahankan (data lama & dashboard DS), pembayaran baru bernilai 'Sesi'.
ALTER TABLE "pembayaran" ALTER COLUMN "periode" SET DEFAULT 'Sesi';

-- Catatan: sesi lama TIDAK otomatis ditautkan ke pembayaran lama.
-- Jalankan `node scripts/backfill-sesi-bayar.js --dry-run` lalu tanpa `--dry-run` bila ingin menautkan data lama.
