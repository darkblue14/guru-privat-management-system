# Laporan Hasil Pengujian Sistem (QA & Verifikasi Teknis)
**Proyek:** Sistem Manajemen & Monitoring Keuangan Guru Privat (`A26-CS295`)  
**Penguji (Fullstack & AI):** Muhammad Fajri (`FS223B6Y1137`), Boy Ishwara Aditama, Adelio Rais Fikri  
**Acuan Spesifikasi:** [01_SRS_Guru_Privat.md](./01_SRS_Guru_Privat.md)  
**Lingkungan Uji:** Desktop (`>= 1280px`), Mobile (`390px` / `>= 320px`), & AI Service (`https://guru-privat-ai-service.vercel.app/`)

---

## 1. Verifikasi Teknis yang Sudah Dijalankan (Server & Build)

Hasil di bawah ini merupakan verifikasi kode, skema database, validator, dan *service* backend yang telah dijalankan dan lolos:

| Komponen Diuji | Perintah / Metode | Hasil yang Diamati | Status |
|---|---|---|---|
| **Build Produksi Frontend** | `npm run build --prefix frontend` (Vite 6) | Seluruh modul (`2077 modules`) ter-bundle bersih tanpa error; halaman dipecah per *chunk* (`DashboardPage`, `LaporanPage`, `AbsensiPage`, `PaymentFlow`, `MasterPage`, dll.). | ✅ Lulus |
| **Validasi Skema & Migrasi Prisma** | `npx prisma validate` & `npx prisma migrate status` | Skema Prisma valid dan seluruh 5 migrasi (termasuk `20261214100000_link_sesi_to_pembayaran`) sinkron dengan database Supabase. | ✅ Lulus |
| **Validator Joi Backend** | Uji skema `absensi`, `tutor`, `pembayaran`, `laporan`, `auth` | Payload valid lolos; payload tidak valid (mis. `sesi_ids: []` pada pembayaran atau password < 12 karakter) ditolak oleh validator. | ✅ Lulus |
| **Service Laporan & Export CSV** | Eksekusi langsung `laporan.service.getReport()` & `exportCsv()` ke DB | Query 6 bulan menghasilkan rekap 4.701 sesi & Rp 91.850.000; filter spesifik (`2026-12`, `T009`, `Mapel`, `Rumah`, `Hadir`) dan export CSV menghasilkan output sesuai filter. | ✅ Lulus |
| **Service Role Tutor & Data Uji** | Eksekusi `tutor.service` & `pembayaran.service` (`T009`) | Jadwal tutor (`11`), absensi tanggal `2026-12-14`, daftar siswa binaan (`3`), dan filter sesi belum dibayar (`5` semua / `3` terfilter) terbaca akurat. | ✅ Lulus |
| **Layanan AI & Swagger Docs** | Deploy FastAPI + `model_tarif.pkl` ke Vercel (`/health`, `/docs`) | Endpoint AI aktif online dengan dokumentasi Swagger UI di `/docs` serta validasi Pydantic + `X-API-Key`. | ✅ Lulus |

---

## 2. Matriks Ketercakupan SRS (`01_SRS_Guru_Privat.md`)

Pemetaan seluruh kebutuhan fungsional dan non-fungsional di SRS terhadap skenario QA:

| Kelompok SRS | ID Kebutuhan | Status di Aplikasi | ID Uji QA |
|---|---|---|---|
| **Umum & Auth** | `FR-01`, `FR-02`, `FR-03`, `FR-04`, `FR-05` | ✅ Terimplementasi | `QA-01`, `QA-02`, `QA-03`, `QA-04`, `QA-18` |
| **Modul Tutor** | `FR-T01` s.d. `FR-T07` | ✅ Terimplementasi | `QA-04`, `QA-05`, `QA-06`, `QA-07`, `QA-08` |
| **Modul Tutor (Ditunda)** | `FR-T08` (riwayat absensi pribadi tutor), `FR-T09` (generator kode undangan di UI Admin) | ⏳ Rencana pengembangan berikutnya (kode undangan via CLI `create-tutor-invite.js`) | *Out of scope rilis ini* |
| **Modul Admin** | `FR-A01` s.d. `FR-A10` | ✅ Terimplementasi | `QA-05` s.d. `QA-17` |
| **Non-Fungsional** | `NFR-01` s.d. `NFR-05` | ✅ Terimplementasi | `QA-16`, `QA-17`, `QA-18`, `QA-19` |

---

## 3. Matriks Pengujian Fungsional, Negatif, & API (End-to-End)

> **Petunjuk Pengisian:** Jalankan aplikasi (`npm run dev` atau URL Demo) serta endpoint AI Service, uji setiap skenario di bawah ini, ganti status `[ ]` menjadi `✅ Lulus` atau `❌ Gagal`, lalu simpan bukti tangkapan layar / respons API.

### 3.1 Autentikasi, Registrasi Undangan, Hak Akses (RBAC), & Profil
| ID | Fitur & Ref SRS | Skenario Pengujian (Positif & Negatif) | Hasil yang Diharapkan | Status | Bukti |
|---|---|---|---|---|---|
| **QA-01** | Login & Logout (`FR-01`) | Login Admin & Tutor dengan email/password benar; uji password salah; lalu klik **Logout**. | Login valid masuk ke `/` (Admin) atau `/tutor/jadwal` (Tutor) dengan cookie `HttpOnly`. Password salah tampil `401`. Logout menghapus sesi dan mengarahkan ke `/login`. | `[ ]` | `img-qa01` |
| **QA-02** | Registrasi Undangan Tutor (`FR-03`) | Buka halaman daftar tutor memakai kode undangan sekali pakai valid; coba daftar ulang dengan kode yang sama atau kode tidak valid. | Registrasi kode valid berhasil membuat akun `TUTOR`; kode yang sudah terpakai atau salah ditolak server (`400`/`404`). | `[ ]` | `img-qa02` |
| **QA-03** | Proteksi Role & Origin (`FR-02`, `NFR-02`) | Saat login sebagai Tutor, coba akses URL `/`, `/laporan`, `/riwayat`, atau `/master/siswa`, serta panggil API siswa milik tutor lain. | Halaman Admin dialihkan; request lintas tutor ditolak server (`403 Forbidden`). | `[ ]` | `img-qa03` |
| **QA-04** | Pengaturan Profil (`/profil` & `/tutor/profil`, `FR-05`, `FR-T07`) | Ubah nama tampilan, ubah email (dengan & tanpa konfirmasi password), dan ubah password (< 12 karakter vs `>= 12` karakter). | Nama & email terupdate; ubah email tanpa password lama ditolak; password < 12 karakter ditolak; password baru bisa dipakai login ulang. | `[ ]` | `img-qa04` |

### 3.2 Alur Operasional Inti: Jadwal → Absensi → Estimasi Tarif → Pembayaran
| ID | Fitur & Ref SRS | Skenario Pengujian | Hasil yang Diharapkan | Status | Bukti |
|---|---|---|---|---|---|
| **QA-05** | Jadwal & Absensi + Tarif Sesi (`FR-T01`, `FR-T02`, `FR-T05`, `FR-A04`) | Buka Absensi (Admin & Tutor), cek daftar jadwal, pilih status `Hadir`, klik *Atur tarif / lokasi*, ubah tipe/tempat belajar, lalu tekan **Estimasi / Hitung AI** dan klik **Pakai Tarif**. | Tutor hanya melihat jadwalnya sendiri; tarif dari ML AE langsung terpasang ke baris sesi dan tersimpan di tabel `sesi` secara transaksional. | `[ ]` | `img-qa05` |
| **QA-06** | Sesi Tambahan Luar Jadwal (`FR-T03`, `FR-T04`, `FR-A04`) | Klik **+ Tambah Sesi**, pilih siswa (Tutor hanya melihat siswa binaannya), ubah tempat belajar (`Di Tempat Les` / `Di Tempat Pelajar`), simpan. | Sesi tersimpan (`jadwal_id = null`) dan langsung muncul di daftar tagihan pembayaran jika berstatus `Hadir`. | `[ ]` | `img-qa06` |
| **QA-07** | Pembayaran Pilih Sesi (`FR-T06`, `FR-A05`) | Buka Pembayaran, pilih siswa → klik **Pilih Sesi** → pakai filter Tipe & Rentang Tanggal → klik **Terapkan Filter & Pilih Otomatis** → pilih `Transfer`/`Cash` → **Simpan**. | Di HP muncul *bottom sheet*, di desktop dialog overlay; sesi tercentang otomatis, nominal = `Σ tarif_dipakai` di server; setelah disimpan, sesi hilang dari daftar belum bayar. | `[ ]` | `img-qa07` |
| **QA-08** | Anti Double-Pay & Kunci Sesi Lunas (`FR-A06`, `NFR-04`) | Coba ubah absensi pada sesi yang bertanda `Sudah Dibayar`, atau kirim ulang `sesi_id` yang sama ke `POST /pembayaran` / `POST /tutor/payments`. | Input absensi sesi lunas terkunci di UI; backend menolak perubahan/pembayaran ganda (`409 Conflict`). | `[ ]` | `img-qa08` |

### 3.3 Dashboard, Laporan, Riwayat, Master Data, & Export CSV
| ID | Fitur & Ref SRS | Skenario Pengujian | Hasil yang Diharapkan | Status | Bukti |
|---|---|---|---|---|---|
| **QA-09** | Dashboard Bulan Berjalan (`FR-A01`, `FR-A02`) | Buka `/` setelah mencatat absensi & pembayaran baru, klik **Refresh**, serta uji tombol Aksi Cepat. | Aksi Cepat paling atas, diikuti Ringkasan AI, 4 KPI, Pemasukan/Minggu + Perlu Dicek, Tutor + Donut, Kepadatan Hari. Angka KPI & grafik terupdate real-time. | `[ ]` | `img-qa09` |
| **QA-10** | Menu Laporan & Export CSV (`FR-A03`) | Buka `/laporan`, uji filter `Periode` (`3m` / `6m` / `12m` / `Bulan Tertentu`), `Tutor`, `Jenis Les`, `Lokasi`, `Status`, klik batang grafik bulan, lalu klik **Export CSV**. | KPI, grafik bulanan, dan tabel/kartu *Detail sesi* berubah sesuai filter; file `.csv` terunduh dengan data sesuai filter aktif. | `[ ]` | `img-qa10` |
| **QA-11** | Riwayat Sesi & Pembayaran (`/riwayat`, `FR-A07`) | Buka `/riwayat`, uji filter multi-kriteria (tanggal/periode, siswa, tutor, status bayar), cek paginasi, lalu klik **Export CSV**. | Daftar riwayat sesi & pembayaran tampil akurat sesuai filter; file `.csv` terunduh tanpa error. | `[ ]` | `img-qa11` |
| **QA-12** | CRUD Data Master (`/master/*`, `FR-A08`) | Uji tambah, edit, dan nonaktifasi lunak (*soft-deactivate*) pada data **Tutor**, **Siswa**, **Tarif**, dan **Jadwal**; uji juga input wajib kosong. | Data tersimpan/terupdate; item yang dinonaktifkan tidak muncul di pilihan aktif tanpa menghapus riwayat transaksi lama; input tidak valid ditolak dengan pesan jelas. | `[ ]` | `img-qa12` |
| **QA-13** | Estimasi Tarif Mandiri (`/estimasi-tarif`, `FR-A09`) | Uji kombinasi `Calistung + Di Tempat Les` vs `Mapel + Di Tempat Pelajar + 60 mnt + Sedang`. | Saat `Di Tempat Les`, durasi & jarak disembunyikan dan tampil tarif tetap Rp 15.000; saat `Di Tempat Pelajar`, tampil kisaran & paket 8x/12x. | `[ ]` | `img-qa13` |

### 3.4 Layanan AI (`guru-privat-ai-service`) & Integrasi API
| ID | Fitur & Endpoint | Skenario Pengujian (Positif & Negatif) | Hasil yang Diharapkan | Status | Bukti |
|---|---|---|---|---|---|
| **QA-14** | Health Check & Keamanan `X-API-Key` | Panggil `GET /health` tanpa key; panggil `POST /predict-fee` & `POST /ai-summary` tanpa header `X-API-Key` dan dengan key salah. | `GET /health` mengembalikan `200 OK` (`model_loaded: true`, `auth_enabled: true`). Tanpa key ditolak `401`; key salah ditolak `403`. | `[ ]` | `img-qa14` |
| **QA-15** | Validasi Kombinasi & 4 Zona Jarak (`POST /predict-fee`) | Kirim kombinasi invalid (`Calistung + 90 mnt`, `Tempat + jarak_km: 5.0`, `Rumah + jarak_km: 0.0`); lalu uji 4 zona jarak (`2.0`, `5.5`, `11.0`, `16.0 km`). | Kombinasi invalid ditolak `422 Unprocessable Entity` dengan pesan bahasa Indonesia. Jarak `16.0 km` (`> 14 km`) menyertakan catatan tambahan uang bensin. | `[ ]` | `img-qa15` |
| **QA-16** | Ringkasan AI, Cache, & Fallback (`FR-A10`, `NFR-04`, `POST /ai-summary`) | Klik **Buat Ringkasan AI Sekarang**, cek **Lihat Riwayat AI**, klik ulang saat data belum berubah; lalu uji dengan data `0` sesi serta simulasi AE mati/timeout. | Output 2–3 kalimat polos tanpa markdown (`**`) dan memakai format bulan Indonesia (`Oktober 2026`). Tombol nonaktif saat fingerprint sama; saat AE mati/timeout sistem tetap membalas `200` dalam mode *fallback*. | `[ ]` | `img-qa16` |
| **QA-17** | Swagger UI (`/docs`) | Buka `https://guru-privat-ai-service.vercel.app/docs`, klik **Authorize** dengan `X-API-Key`, dan jalankan *Try it out* pada `/predict-fee`. | Swagger UI terbuka, autentikasi `X-API-Key` berfungsi, dan respons `200 OK` sesuai skema OpenAPI. | `[ ]` | `img-qa17` |

### 3.5 Kebutuhan Non-Fungsional (Responsivitas, Keamanan, & Bahasa)
| ID | Kategori & Ref SRS | Skenario Pengujian | Hasil yang Diharapkan | Status | Bukti |
|---|---|---|---|---|---|
| **QA-18** | Responsivitas & Performa (`FR-04`, `NFR-01`, `NFR-03`) | Cek seluruh halaman di DevTools mobile `390x844` (dan `320px`), HP fisik, serta desktop `>= 1280px`. | Mobile: hamburger drawer, tabel tampil sebagai kartu, target sentuh `>= 44px`, font input `16px` tanpa zoom iOS, tanpa scroll horizontal. Desktop: sidebar kiri tanpa header bar atas. | `[ ]` | `img-qa18` |
| **QA-19** | Bahasa & Keamanan Variabel (`NFR-02`, `NFR-05`) | Periksa format mata uang, nama hari, pesan error di seluruh halaman, serta pastikan `AI_API_SECRET` tidak terekspos di bundle frontend. | Seluruh UI & pesan error berbahasa Indonesia (`Rp`, `Senin`–`Minggu`); `AI_API_SECRET` hanya ada di environment backend. | `[ ]` | `img-qa19` |

---

## 4. Ringkasan Catatan & Tindak Lanjut
* **Catatan Cakupan SRS:** Seluruh fitur inti `FR-01`–`FR-05`, `FR-T01`–`FR-T07`, `FR-A01`–`FR-A10`, serta `NFR-01`–`NFR-05` sudah tercakup dalam matriks QA di atas. Dua fitur berstatus *rencana pengembangan berikutnya* pada SRS (`FR-T08` riwayat absensi tutor & `FR-T09` generator kode undangan di UI Admin) berada di luar cakupan rilis saat ini.
* **Temuan Bug / Kendala Selama Uji:** *(Isi jika ditemukan bug selama pengujian browser/API)*
* **Kesimpulan QA:** `[ ] Layak Lanjut ke UAT` / `[ ] Perlu Perbaikan`
