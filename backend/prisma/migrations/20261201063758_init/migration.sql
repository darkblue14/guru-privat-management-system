-- CreateTable
CREATE TABLE "tutor" (
    "tutor_id" VARCHAR(20) NOT NULL,
    "nama" VARCHAR(120) NOT NULL,
    "wilayah" VARCHAR(150) NOT NULL,
    "no_hp" VARCHAR(30),
    "status" VARCHAR(20) NOT NULL DEFAULT 'Aktif',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "tutor_pkey" PRIMARY KEY ("tutor_id")
);

-- CreateTable
CREATE TABLE "siswa" (
    "siswa_id" VARCHAR(20) NOT NULL,
    "nama" VARCHAR(150) NOT NULL,
    "alamat" VARCHAR(255) NOT NULL,
    "jenis_les" VARCHAR(30) NOT NULL,
    "lokasi_les" VARCHAR(30) NOT NULL,
    "tutor_id" VARCHAR(20) NOT NULL,
    "tarif" INTEGER NOT NULL,
    "status" VARCHAR(20) NOT NULL DEFAULT 'Aktif',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "siswa_pkey" PRIMARY KEY ("siswa_id")
);

-- CreateTable
CREATE TABLE "tarif" (
    "tarif_id" VARCHAR(20) NOT NULL,
    "jenis_les" VARCHAR(30) NOT NULL,
    "lokasi_les" VARCHAR(30) NOT NULL,
    "area" VARCHAR(50) NOT NULL,
    "harga_min" INTEGER NOT NULL,
    "harga_max" INTEGER NOT NULL,
    "durasi_menit" VARCHAR(30) NOT NULL,

    CONSTRAINT "tarif_pkey" PRIMARY KEY ("tarif_id")
);

-- CreateTable
CREATE TABLE "jadwal" (
    "jadwal_id" VARCHAR(20) NOT NULL,
    "siswa_id" VARCHAR(20) NOT NULL,
    "tutor_id" VARCHAR(20) NOT NULL,
    "hari" VARCHAR(20) NOT NULL,
    "jam_mulai" VARCHAR(10) NOT NULL,
    "tipe_sesi" VARCHAR(30) NOT NULL DEFAULT 'Individual',
    "aktif" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "jadwal_pkey" PRIMARY KEY ("jadwal_id")
);

-- CreateTable
CREATE TABLE "sesi" (
    "sesi_id" VARCHAR(20) NOT NULL,
    "jadwal_id" VARCHAR(20),
    "siswa_id" VARCHAR(20) NOT NULL,
    "tutor_id" VARCHAR(20) NOT NULL,
    "tanggal" DATE NOT NULL,
    "status" VARCHAR(20) NOT NULL,
    "tarif_dipakai" INTEGER NOT NULL,
    "catatan" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "sesi_pkey" PRIMARY KEY ("sesi_id")
);

-- CreateTable
CREATE TABLE "pembayaran" (
    "bayar_id" VARCHAR(20) NOT NULL,
    "siswa_id" VARCHAR(20) NOT NULL,
    "periode" VARCHAR(20) NOT NULL,
    "nominal" INTEGER NOT NULL,
    "tanggal_bayar" DATE NOT NULL,
    "metode" VARCHAR(20) NOT NULL,
    "dicatat_oleh" VARCHAR(30) NOT NULL,
    "catatan" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "pembayaran_pkey" PRIMARY KEY ("bayar_id")
);

-- CreateTable
CREATE TABLE "ai_summary_history" (
    "id" TEXT NOT NULL,
    "periode_bulan" VARCHAR(7) NOT NULL,
    "filter_tutor_id" VARCHAR(20),
    "total_pemasukan" INTEGER NOT NULL,
    "sesi_hadir" INTEGER NOT NULL,
    "murid_aktif" INTEGER NOT NULL DEFAULT 0,
    "top_kategori" VARCHAR(50),
    "tagihan_pending" INTEGER NOT NULL DEFAULT 0,
    "summary_text" TEXT NOT NULL,
    "provider_status" VARCHAR(20) NOT NULL,
    "data_fingerprint" VARCHAR(100) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ai_summary_history_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "sesi_tanggal_idx" ON "sesi"("tanggal");

-- CreateIndex
CREATE INDEX "sesi_tutor_id_tanggal_idx" ON "sesi"("tutor_id", "tanggal");

-- CreateIndex
CREATE INDEX "pembayaran_tanggal_bayar_idx" ON "pembayaran"("tanggal_bayar");

-- CreateIndex
CREATE INDEX "pembayaran_siswa_id_tanggal_bayar_idx" ON "pembayaran"("siswa_id", "tanggal_bayar");

-- CreateIndex
CREATE INDEX "ai_summary_history_periode_bulan_created_at_idx" ON "ai_summary_history"("periode_bulan", "created_at" DESC);

-- AddForeignKey
ALTER TABLE "siswa" ADD CONSTRAINT "siswa_tutor_id_fkey" FOREIGN KEY ("tutor_id") REFERENCES "tutor"("tutor_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "jadwal" ADD CONSTRAINT "jadwal_siswa_id_fkey" FOREIGN KEY ("siswa_id") REFERENCES "siswa"("siswa_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "jadwal" ADD CONSTRAINT "jadwal_tutor_id_fkey" FOREIGN KEY ("tutor_id") REFERENCES "tutor"("tutor_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sesi" ADD CONSTRAINT "sesi_jadwal_id_fkey" FOREIGN KEY ("jadwal_id") REFERENCES "jadwal"("jadwal_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sesi" ADD CONSTRAINT "sesi_siswa_id_fkey" FOREIGN KEY ("siswa_id") REFERENCES "siswa"("siswa_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sesi" ADD CONSTRAINT "sesi_tutor_id_fkey" FOREIGN KEY ("tutor_id") REFERENCES "tutor"("tutor_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pembayaran" ADD CONSTRAINT "pembayaran_siswa_id_fkey" FOREIGN KEY ("siswa_id") REFERENCES "siswa"("siswa_id") ON DELETE RESTRICT ON UPDATE CASCADE;
