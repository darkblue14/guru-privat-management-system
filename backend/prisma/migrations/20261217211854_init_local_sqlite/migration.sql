-- CreateTable
CREATE TABLE "app_user" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password_hash" TEXT NOT NULL,
    "role" TEXT NOT NULL DEFAULT 'ADMIN',
    "tutor_id" TEXT,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "app_user_tutor_id_fkey" FOREIGN KEY ("tutor_id") REFERENCES "tutor" ("tutor_id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "tutor" (
    "tutor_id" TEXT NOT NULL PRIMARY KEY,
    "nama" TEXT NOT NULL,
    "wilayah" TEXT NOT NULL,
    "area" TEXT,
    "desa" TEXT,
    "no_hp" TEXT,
    "status" TEXT NOT NULL DEFAULT 'Aktif',
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "tutor_invite" (
    "tutor_id" TEXT NOT NULL PRIMARY KEY,
    "token_hash" TEXT NOT NULL,
    "expires_at" DATETIME NOT NULL,
    "used_at" DATETIME,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "tutor_invite_tutor_id_fkey" FOREIGN KEY ("tutor_id") REFERENCES "tutor" ("tutor_id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "siswa" (
    "siswa_id" TEXT NOT NULL PRIMARY KEY,
    "nama" TEXT NOT NULL,
    "alamat" TEXT,
    "area" TEXT,
    "desa" TEXT,
    "jenis_les" TEXT NOT NULL,
    "lokasi_les" TEXT NOT NULL,
    "tutor_id" TEXT NOT NULL,
    "tarif" INTEGER NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'Aktif',
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "siswa_tutor_id_fkey" FOREIGN KEY ("tutor_id") REFERENCES "tutor" ("tutor_id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "tarif" (
    "tarif_id" TEXT NOT NULL PRIMARY KEY,
    "jenis_les" TEXT NOT NULL,
    "lokasi_les" TEXT NOT NULL,
    "area" TEXT NOT NULL,
    "harga_min" INTEGER NOT NULL,
    "harga_max" INTEGER NOT NULL,
    "durasi_menit" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "jadwal" (
    "jadwal_id" TEXT NOT NULL PRIMARY KEY,
    "siswa_id" TEXT NOT NULL,
    "tutor_id" TEXT NOT NULL,
    "hari" TEXT NOT NULL,
    "jam_mulai" TEXT NOT NULL,
    "slot_waktu" TEXT,
    "tipe_sesi" TEXT NOT NULL DEFAULT 'Individual',
    "aktif" BOOLEAN NOT NULL DEFAULT true,
    CONSTRAINT "jadwal_siswa_id_fkey" FOREIGN KEY ("siswa_id") REFERENCES "siswa" ("siswa_id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "jadwal_tutor_id_fkey" FOREIGN KEY ("tutor_id") REFERENCES "tutor" ("tutor_id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "sesi" (
    "sesi_id" TEXT NOT NULL PRIMARY KEY,
    "jadwal_id" TEXT,
    "siswa_id" TEXT NOT NULL,
    "tutor_id" TEXT NOT NULL,
    "tanggal" DATETIME NOT NULL,
    "status" TEXT NOT NULL,
    "tarif_dipakai" INTEGER NOT NULL,
    "jenis_les" TEXT,
    "lokasi_les" TEXT,
    "catatan" TEXT,
    "bayar_id" TEXT,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "sesi_jadwal_id_fkey" FOREIGN KEY ("jadwal_id") REFERENCES "jadwal" ("jadwal_id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "sesi_siswa_id_fkey" FOREIGN KEY ("siswa_id") REFERENCES "siswa" ("siswa_id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "sesi_tutor_id_fkey" FOREIGN KEY ("tutor_id") REFERENCES "tutor" ("tutor_id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "sesi_bayar_id_fkey" FOREIGN KEY ("bayar_id") REFERENCES "pembayaran" ("bayar_id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "pembayaran" (
    "bayar_id" TEXT NOT NULL PRIMARY KEY,
    "siswa_id" TEXT NOT NULL,
    "periode" TEXT NOT NULL DEFAULT 'Sesi',
    "nominal" INTEGER NOT NULL,
    "tanggal_bayar" DATETIME NOT NULL,
    "metode" TEXT NOT NULL,
    "metode_kategori" TEXT,
    "channel_bayar" TEXT,
    "dicatat_oleh" TEXT NOT NULL,
    "catatan" TEXT,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "pembayaran_siswa_id_fkey" FOREIGN KEY ("siswa_id") REFERENCES "siswa" ("siswa_id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ai_summary_history" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "periode_bulan" TEXT NOT NULL,
    "filter_tutor_id" TEXT,
    "total_pemasukan" INTEGER NOT NULL,
    "sesi_hadir" INTEGER NOT NULL,
    "murid_aktif" INTEGER NOT NULL DEFAULT 0,
    "top_kategori" TEXT,
    "tagihan_pending" INTEGER NOT NULL DEFAULT 0,
    "summary_text" TEXT NOT NULL,
    "provider_status" TEXT NOT NULL,
    "data_fingerprint" TEXT NOT NULL,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateIndex
CREATE UNIQUE INDEX "app_user_email_key" ON "app_user"("email");

-- CreateIndex
CREATE UNIQUE INDEX "app_user_tutor_id_key" ON "app_user"("tutor_id");

-- CreateIndex
CREATE UNIQUE INDEX "tutor_invite_token_hash_key" ON "tutor_invite"("token_hash");

-- CreateIndex
CREATE INDEX "sesi_bayar_id_idx" ON "sesi"("bayar_id");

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
