# Laporan Hasil Pengujian Sistem (QA & Verifikasi Teknis)
**Proyek:** Sistem Manajemen & Monitoring Keuangan Guru Privat (`A26-CS295`)  
**Penguji (Fullstack):** Muhammad Fajri (`FS223B6Y1137`)  
**Lingkungan Uji:** Windows / Browser Desktop (`>= 1280px`) & Mobile (`390px`)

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

---

## 2. Matriks Pengujian Fungsional & Negatif (Browser End-to-End)

> **Petunjuk Pengisian:** Jalankan aplikasi (`npm run dev` atau URL Demo), uji setiap skenario di bawah ini lewat browser, ganti status `[ ]` menjadi `✅ Lulus` atau `❌ Gagal`, lalu simpan bukti tangkapan layar.

### 2.1 Autentikasi, Hak Akses (RBAC), & Profil
| ID | Fitur | Skenario Pengujian (Positif & Negatif) | Hasil yang Diharapkan | Status | Bukti |
|---|---|---|---|---|---|
| **QA-01** | Login Admin & Tutor | Login dengan email/password benar; uji juga password salah. | Login valid masuk ke `/` (Admin) atau `/tutor/jadwal` (Tutor). Password salah tampil pesan error `401`. | `[ ]` | `img-qa01` |
| **QA-02** | Proteksi Role (`RBAC`) | Saat login sebagai Tutor, coba akses URL `/`, `/laporan`, atau `/master/siswa` dan panggil API siswa milik tutor lain. | Halaman Admin dialihkan; request lintas tutor ditolak server (`403 Forbidden`). | `[ ]` | `img-qa02` |
| **QA-03** | Pengaturan Profil (`/profil` & `/tutor/profil`) | Ubah nama tampilan, ubah email (dengan & tanpa konfirmasi password), dan ubah password (< 12 karakter vs `>= 12` karakter). | Nama & email terupdate; ubah email tanpa password lama ditolak; password < 12 karakter ditolak; password baru bisa dipakai login ulang. | `[ ]` | `img-qa03` |

### 2.2 Alur Operasional Inti (Absensi → Estimasi Tarif → Pembayaran)
| ID | Fitur | Skenario Pengujian | Hasil yang Diharapkan | Status | Bukti |
|---|---|---|---|---|---|
| **QA-04** | Absensi + Tarif Sesi (Admin & Tutor) | Buka Absensi, pilih status `Hadir`, klik *Atur tarif / lokasi*, ubah tipe/tempat belajar, lalu tekan **Estimasi / Hitung AI** dan klik **Pakai Tarif**. | Tarif dari ML AE langsung terpasang ke baris sesi dan tersimpan di tabel `sesi`. | `[ ]` | `img-qa04` |
| **QA-05** | Sesi Tambahan Luar Jadwal | Klik **+ Tambah Sesi**, pilih siswa, ubah tempat belajar (`Di Tempat Les` / `Di Tempat Pelajar`), simpan. | Sesi tersimpan (`jadwal_id = null`) dan langsung muncul di daftar tagihan pembayaran jika berstatus `Hadir`. | `[ ]` | `img-qa05` |
| **QA-06** | Pembayaran Pilih Sesi (`Sheet`) | Buka Pembayaran, pilih siswa → klik **Pilih Sesi** → pakai filter Tipe & Rentang Tanggal → klik **Terapkan Filter & Pilih Otomatis** → pilih `Transfer`/`Cash` → **Simpan**. | Di HP muncul *bottom sheet*, di desktop dialog overlay; sesi tercentang otomatis, nominal = jumlah tarif tiap sesi; setelah disimpan, sesi hilang dari daftar belum bayar. | `[ ]` | `img-qa06` |
| **QA-07** | Anti Double-Pay & Kunci Sesi Lunas | Coba ubah absensi pada sesi yang bertanda `Sudah Dibayar`, atau kirim ulang `sesi_id` yang sama ke `POST /pembayaran`. | Input absensi sesi lunas terkunci di UI; backend menolak perubahan/pembayaran ganda (`409 Conflict`). | `[ ]` | `img-qa07` |

### 2.3 Dashboard, Laporan, AI, & Responsivitas
| ID | Fitur | Skenario Pengujian | Hasil yang Diharapkan | Status | Bukti |
|---|---|---|---|---|---|
| **QA-08** | Dashboard Bulan Berjalan | Buka `/` setelah mencatat absensi & pembayaran baru, klik **Refresh**. | Aksi Cepat paling atas, diikuti Ringkasan AI, 4 KPI, Pemasukan/Minggu + Perlu Dicek, Tutor + Donut, Kepadatan Hari. Angka KPI & grafik terupdate real-time. | `[ ]` | `img-qa08` |
| **QA-09** | Menu Laporan & Export CSV | Buka `/laporan`, uji filter `Periode` (`6m` / `Bulan Tertentu`), `Tutor`, `Jenis Les`, `Lokasi`, `Status`, klik batang grafik bulan, lalu klik **Export CSV**. | KPI, grafik bulanan, dan tabel/kartu *Detail sesi* berubah sesuai filter; file `.csv` terunduh dengan data sesuai filter aktif. | `[ ]` | `img-qa09` |
| **QA-10** | Estimasi Tarif Mandiri (`/estimasi-tarif`) | Uji kombinasi `Calistung + Di Tempat Les` vs `Mapel + Di Tempat Pelajar + 60 mnt + Sedang`. | Saat `Di Tempat Les`, durasi & jarak disembunyikan dan tampil tarif tetap Rp 15.000; saat `Di Tempat Pelajar`, tampil kisaran & paket 8x/12x. | `[ ]` | `img-qa10` |
| **QA-11** | Ringkasan AI & Fallback | Klik **Buat Ringkasan AI Sekarang** lalu cek **Lihat Riwayat AI**. Uji saat layanan AE dimatikan. | Ringkasan tampil, masuk riwayat DB, tombol jadi nonaktif sampai ada data baru; jika AE mati sistem tetap membalas `200` dengan mode cadangan. | `[ ]` | `img-qa11` |
| **QA-12** | Responsif Mobile (`390px`) & Desktop (`>= 1280px`) | Cek seluruh halaman di DevTools mobile `390x844` dan HP fisik. | Mobile: hamburger drawer, tabel tampil sebagai kartu, input jelas terbaca tanpa zoom iOS, tanpa scroll horizontal. Desktop: sidebar kiri tanpa header bar atas. | `[ ]` | `img-qa12` |

---

## 3. Ringkasan Catatan & Tindak Lanjut
* **Temuan Bug / Kendala Selama Uji:** *(Isi jika ditemukan bug selama pengujian browser)*
* **Kesimpulan QA:** `[ ] Layak Lanjut ke UAT` / `[ ] Perlu Perbaikan`
