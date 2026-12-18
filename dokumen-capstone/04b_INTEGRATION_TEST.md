# Laporan Integration Test (Pengujian Integrasi)
**Proyek:** Sistem Manajemen & Monitoring Keuangan Guru Privat (`A26-CS295`)  
**Cakupan:** Pengujian integrasi antar-lapisan (Backend Express ↔ PostgreSQL/Prisma dan Backend Express ↔ Microservice AI FastAPI)  
**Acuan:** [01_SRS_Guru_Privat.md](./01_SRS_Guru_Privat.md)

---

## 1. Ringkasan Integration Test yang Sudah Terverifikasi

| ID | Integrasi Diuji | Metode / Perintah Uji | Hasil yang Diamati | Status |
|---|---|---|---|---|
| **IT-01** | **Prisma Schema ↔ Database Supabase** | `npx prisma validate` & `npx prisma migrate status` | Skema Prisma valid dan seluruh 5 migrasi (termasuk `20261214100000_link_sesi_to_pembayaran`) sinkron dengan database Supabase. | ✅ Lulus |
| **IT-02** | **Backend `laporan.service` ↔ PostgreSQL** | Eksekusi `laporan.service.getReport()` & `exportCsv()` ke DB | Query 6 bulan menghasilkan rekap 4.701 sesi & Rp 91.850.000; filter spesifik (`2026-12`, `T009`, `Mapel`, `Rumah`, `Hadir`) dan export CSV sesuai filter. | ✅ Lulus |
| **IT-03** | **Backend `tutor.service` & `pembayaran.service` ↔ PostgreSQL** | Eksekusi service untuk akun `T009` | Jadwal tutor (`11`), absensi `2026-12-14`, siswa binaan (`3`), dan sesi belum dibayar (`5` semua / `3` terfilter) terbaca akurat. | ✅ Lulus |
| **IT-04** | **Deployment & Health AI Service** | `GET https://guru-privat-ai-service.vercel.app/health` | Layanan FastAPI + `model_tarif.pkl` aktif online (`status: "awake"`, `model_loaded: true`, `auth_enabled: true`) dan Swagger UI tersedia di `/docs`. | ✅ Lulus |

---

## 2. Daftar Integration Test Terperinci

> **Petunjuk Pengisian:** Jalankan pengujian integrasi antar-service untuk item yang masih `[ ]`, catat hasil aktual, dan ubah status menjadi `✅ Lulus` atau `❌ Gagal`.

### 2.1 Backend Express ↔ PostgreSQL (Transaksi & RBAC)
| ID | Jalur Integrasi | Skenario Pengujian | Hasil yang Diharapkan | Status |
|---|---|---|---|---|
| **IT-05** | `POST /auth/login` & `/auth/me` ↔ DB + Cookie | Login kredensial valid → panggil `GET /auth/me` dengan cookie `HttpOnly` → panggil `POST /auth/logout` → panggil `GET /auth/me`. | Login menerbitkan cookie `HttpOnly`; `/auth/me` mengembalikan profil & role; setelah logout `/auth/me` mengembalikan `401`. | `[ ]` |
| **IT-06** | Middleware RBAC ↔ DB Kepemilikan | Login sebagai Tutor `T009`, panggil endpoint absensi/pembayaran untuk `siswa_id` milik tutor lain. | Backend mengecek relasi tutor-siswa di DB dan menolak dengan `403 Forbidden`. | `[ ]` |
| **IT-07** | Transaksi Pembayaran (`prisma.$transaction`) | Simpan pembayaran untuk `[sesi_A, sesi_B]`, lalu kirim ulang `POST /pembayaran` dengan `sesi_A`. | Transaksi pertama mengisi `sesi.bayar_id` dan `pembayaran.nominal`; transaksi kedua ditolak `409 Conflict` tanpa mengubah data. | `[ ]` |
| **IT-08** | Soft-Deactivate Master Data ↔ Riwayat | Nonaktifkan 1 siswa/tutor di `/master/*`, lalu panggil `GET /laporan` & `GET /riwayat`. | Siswa/tutor hilang dari daftar aktif (`absensi`/`jadwal`), tetapi riwayat sesi & pembayarannya tetap muncul utuh di laporan. | `[ ]` |

### 2.2 Backend Express ↔ AI Service (`guru-privat-ai-service`)
| ID | Jalur Integrasi | Skenario Pengujian | Hasil yang Diharapkan | Status |
|---|---|---|---|---|
| **IT-09** | Autentikasi Server-to-Server (`X-API-Key`) | Panggil `POST /predict-fee` dan `POST /ai-summary` tanpa `X-API-Key` dan dengan `X-API-Key` salah vs benar. | Tanpa key → `401`; key salah → `403`; key benar → `200 OK`. | `[ ]` |
| **IT-10** | Express `/ai/predict-fee` ↔ FastAPI `/predict-fee` | Kirim payload valid (`Mapel`, `Rumah`, `60`, `5.5`) dan invalid (`Calistung`, `Rumah`, `90`, `5.5`) dari Express ke FastAPI. | Payload valid mengembalikan `recommended_fee: 30000`, `paket_8x`, `paket_12x`; payload invalid ditolak (`400` di Joi / `422` di Pydantic). | `[ ]` |
| **IT-11** | Express `/ai/summary` ↔ FastAPI `/ai-summary` ↔ `ai_summary_history` | Klik ringkasan AI saat data berubah vs saat fingerprint sama; lalu uji saat timeout/AE dimatikan. | Ringkasan tersimpan di `ai_summary_history`; request dengan fingerprint sama memakai cache; saat AE mati/timeout sistem mengembalikan `200 OK` dengan `source: "fallback"`. | `[ ]` |
