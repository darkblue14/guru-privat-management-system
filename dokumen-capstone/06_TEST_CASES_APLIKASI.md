# Dokumen Test Case Pengujian Aplikasi (App Testing)
**Proyek:** Sistem Manajemen & Monitoring Keuangan Guru Privat (`A26-CS295`)  
**Acuan Spesifikasi:** [01_SRS_Guru_Privat.md](./01_SRS_Guru_Privat.md), [04a_UNIT_TEST.md](./04a_UNIT_TEST.md), & [04b_INTEGRATION_TEST.md](./04b_INTEGRATION_TEST.md)  
**Target Pengujian:** Web App Fullstack (Admin & Tutor) + Microservice AI (`guru-privat-ai-service`)

---

## Ringkasan Daftar Test Case

| ID Test Case | Modul | Ref SRS | Jenis Uji | Status |
|---|---|---|---|---|
| `TC-01` | Autentikasi (Login & Logout) | `FR-01` | Positif & Negatif | `[ ]` |
| `TC-02` | Registrasi Tutor via Kode Undangan | `FR-03` | Positif & Negatif | `[ ]` |
| `TC-03` | Proteksi Hak Akses (RBAC) | `FR-02`, `NFR-02` | Negatif / Keamanan | `[ ]` |
| `TC-04` | Pengaturan Profil & Password | `FR-05`, `FR-T07` | Positif & Negatif | `[ ]` |
| `TC-05` | Jadwal, Absensi, & Tarif Sesi AI | `FR-T01`, `FR-T02`, `FR-T05`, `FR-A04` | Positif (E2E) | `[ ]` |
| `TC-06` | Sesi Tambahan Luar Jadwal | `FR-T03`, `FR-T04`, `FR-A04` | Positif | `[ ]` |
| `TC-07` | Pembayaran Pilih Sesi & Filter Otomatis | `FR-T06`, `FR-A05` | Positif (E2E) | `[ ]` |
| `TC-08` | Anti Double-Pay & Kunci Sesi Lunas | `FR-A06`, `NFR-04` | Negatif | `[ ]` |
| `TC-09` | Dashboard Bulan Berjalan & Aksi Cepat | `FR-A01`, `FR-A02` | Positif | `[ ]` |
| `TC-10` | Laporan Multi-Filter & Export CSV | `FR-A03` | Positif | `[ ]` |
| `TC-11` | Riwayat Sesi & Pembayaran (`/riwayat`) | `FR-A07` | Positif | `[ ]` |
| `TC-12` | CRUD Data Master & Soft-Deactivate | `FR-A08` | Positif & Negatif | `[ ]` |
| `TC-13` | Kalkulator Estimasi Tarif Mandiri | `FR-A09` | Positif | `[ ]` |
| `TC-14` | AI Service Health & Keamanan `X-API-Key` | `NFR-02` | Positif & Negatif | `[ ]` |
| `TC-15` | AI Service Validasi `422` & 4 Zona Jarak | `FR-A09` | Positif & Negatif | `[ ]` |
| `TC-16` | Ringkasan Bisnis AI, Cache, & Fallback | `FR-A10`, `NFR-04` | Positif & Negatif | `[ ]` |
| `TC-17` | Dokumentasi Interaktif Swagger UI (`/docs`) | API Docs | Positif | `[ ]` |
| `TC-18` | Responsivitas Mobile & Desktop | `FR-04`, `NFR-01`, `NFR-03` | Non-Fungsional | `[ ]` |
| `TC-19` | Bahasa Indonesia & Isolasi Secret | `NFR-02`, `NFR-05` | Non-Fungsional | `[ ]` |

---

## Detail Test Case

### `TC-01` — Login & Logout Admin / Tutor
- **Prakondisi:** Akun Admin dan akun Tutor aktif tersedia di database; pengguna berada di halaman `/login`.
- **Data Uji:**
  - Valid Admin: email & password Admin yang terdaftar.
  - Valid Tutor: email & password Tutor (`T009`) yang terdaftar.
  - Invalid: password salah (`SalahPassword123`).
- **Langkah Pengujian:**
  1. Masukkan email Admin + password salah, lalu klik **Masuk**.
  2. Masukkan email Admin + password benar, lalu klik **Masuk**.
  3. Klik tombol **Logout**, lalu ulangi login dengan akun Tutor.
- **Hasil yang Diharapkan:**
  1. Login password salah ditolak dengan HTTP `401` dan pesan error berbahasa Indonesia.
  2. Login Admin valid mengarahkan ke `/` dengan cookie `HttpOnly`.
  3. Logout menghapus sesi dan mengarahkan ke `/login`; login Tutor valid mengarahkan ke `/tutor/jadwal`.
- **Hasil Aktual:** `____________________` | **Status:** `[ ] Pass` / `[ ] Fail`

---

### `TC-02` — Registrasi Tutor via Kode Undangan Sekali Pakai
- **Prakondisi:** Tersedia 1 kode undangan valid yang belum digunakan (dibuat via `create-tutor-invite.js`).
- **Data Uji:**
  - Kode valid (1x pakai), email baru, password `>= 12` karakter.
  - Kode tidak valid (`INVALID-CODE`) dan kode yang sudah dipakai.
- **Langkah Pengujian:**
  1. Buka halaman registrasi tutor, masukkan kode undangan tidak valid, lalu submit.
  2. Masukkan kode undangan valid, isi nama, email baru, dan password valid (`>= 12` karakter), lalu submit.
  3. Coba daftar lagi menggunakan kode yang sama.
- **Hasil yang Diharapkan:**
  1. Kode tidak valid ditolak (`400`/`404`) dengan pesan error yang jelas.
  2. Registrasi dengan kode valid berhasil membuat akun `TUTOR` dan bisa dipakai login.
  3. Penggunaan ulang kode yang sama ditolak oleh server.
- **Hasil Aktual:** `____________________` | **Status:** `[ ] Pass` / `[ ] Fail`

---

### `TC-03` — Proteksi Hak Akses (RBAC) & Kepemilikan Data
- **Prakondisi:** Pengguna login sebagai Tutor (`T009`).
- **Data Uji:** URL `/`, `/laporan`, `/riwayat`, `/master/siswa`, serta ID siswa milik tutor lain (`T001`).
- **Langkah Pengujian:**
  1. Akses langsung URL `/`, `/laporan`, `/riwayat`, dan `/master/siswa` melalui address bar browser.
  2. Kirim request API (`GET` / `POST`) untuk membaca atau mencatat absensi/pembayaran siswa milik tutor lain.
- **Hasil yang Diharapkan:**
  1. Seluruh halaman Admin otomatis dialihkan ke area Tutor (`/tutor/jadwal`).
  2. Request lintas tutor ditolak backend dengan HTTP `403 Forbidden`.
- **Hasil Aktual:** `____________________` | **Status:** `[ ] Pass` / `[ ] Fail`

---

### `TC-04` — Pengaturan Profil & Ubah Password
- **Prakondisi:** Pengguna login di `/profil` (Admin) atau `/tutor/profil` (Tutor).
- **Data Uji:** Nama baru, email baru tanpa password lama, password baru `abc123` (< 12 karakter), password baru `PasswordBaru2026!` (`>= 12` karakter).
- **Langkah Pengujian:**
  1. Ubah nama tampilan lalu simpan.
  2. Coba ubah email tanpa mengisi password saat ini.
  3. Coba ubah password dengan `abc123` (< 12 karakter).
  4. Ubah password dengan `PasswordBaru2026!` lalu login ulang.
- **Hasil yang Diharapkan:**
  1. Nama tampilan terupdate.
  2. Perubahan email tanpa konfirmasi password saat ini ditolak.
  3. Password `< 12` karakter ditolak validator Joi; password `>= 12` karakter berhasil disimpan dan bisa dipakai login ulang.
- **Hasil Aktual:** `____________________` | **Status:** `[ ] Pass` / `[ ] Fail`

---

### `TC-05` — Jadwal, Catat Absensi, & Estimasi Tarif AI Inline
- **Prakondisi:** Login sebagai Tutor (`T009`) atau Admin di halaman Absensi; tersedia jadwal aktif untuk tanggal uji.
- **Data Uji:** Status `Hadir`, jenis `Mapel`, lokasi `Di Tempat Pelajar`, durasi `60` menit, jarak `Sedang (5.5 km)`.
- **Langkah Pengujian:**
  1. Pastikan Tutor hanya melihat daftar jadwal miliknya sendiri.
  2. Pilih status `Hadir` pada salah satu sesi, klik *Atur tarif / lokasi*.
  3. Pilih parameter di atas, klik **Estimasi / Hitung AI**, lalu klik **Pakai Tarif** dan **Simpan**.
- **Hasil yang Diharapkan:**
  1. Layanan ML mengembalikan saran tarif (`Rp 30.000`) beserta penjelasan.
  2. Tarif langsung terpasang ke baris sesi dan tersimpan di tabel `sesi` (`tarif_dipakai`, `jenis_les`, `lokasi_les`).
- **Hasil Aktual:** `____________________` | **Status:** `[ ] Pass` / `[ ] Fail`

---

### `TC-06` — Tambah Sesi Tambahan Luar Jadwal
- **Prakondisi:** Login sebagai Tutor (`T009`) atau Admin di halaman Absensi.
- **Data Uji:** Siswa binaan aktif, status `Hadir`, tempat belajar `Di Tempat Les` (`Rp 15.000`).
- **Langkah Pengujian:**
  1. Klik **+ Tambah Sesi**.
  2. Pastikan daftar siswa pada akun Tutor hanya menampilkan siswa binaannya.
  3. Pilih siswa, ubah tempat belajar ke `Di Tempat Les`, isi status `Hadir`, lalu klik **Simpan**.
- **Hasil yang Diharapkan:**
  1. Sesi tersimpan di database dengan `jadwal_id = null`.
  2. Sesi langsung muncul pada daftar tagihan belum bayar di menu Pembayaran.
- **Hasil Aktual:** `____________________` | **Status:** `[ ] Pass` / `[ ] Fail`

---

### `TC-07` — Pembayaran Pilih Sesi & Filter Otomatis
- **Prakondisi:** Terdapat minimal 2 sesi `Hadir` yang belum dibayar (`bayar_id = null`) untuk 1 siswa.
- **Data Uji:** Filter Tipe `Mapel`, rentang tanggal bulan berjalan, metode `Transfer`.
- **Langkah Pengujian:**
  1. Buka menu Pembayaran dan pilih siswa.
  2. Klik **Pilih Sesi** (mobile: *bottom sheet*; desktop: dialog overlay).
  3. Atur filter Tipe & Rentang Tanggal, klik **Terapkan Filter & Pilih Otomatis**.
  4. Pilih metode `Transfer` lalu klik **Simpan**.
- **Hasil yang Diharapkan:**
  1. Sesi yang cocok tercentang otomatis dan total nominal = `Σ tarif_dipakai` dihitung ulang di server.
  2. Setelah disimpan, `sesi.bayar_id` terisi dan sesi tersebut hilang dari daftar belum dibayar.
- **Hasil Aktual:** `____________________` | **Status:** `[ ] Pass` / `[ ] Fail`

---

### `TC-08` — Anti Double-Pay & Penguncian Sesi Lunas
- **Prakondisi:** Terdapat 1 sesi `Hadir` yang sudah dibayar pada `TC-07`.
- **Data Uji:** `sesi_id` milik sesi yang sudah lunas.
- **Langkah Pengujian:**
  1. Buka kembali halaman Absensi untuk tanggal sesi tersebut dan cek kontrol edit pada baris sesi yang bertanda `Sudah Dibayar`.
  2. Kirim request `POST /pembayaran` (atau `POST /tutor/payments`) berisi `sesi_id` yang sudah dibayar.
- **Hasil yang Diharapkan:**
  1. Input absensi untuk sesi lunas terkunci di UI.
  2. Backend menolak pembayaran ganda atau perubahan sesi lunas dengan HTTP `409 Conflict`.
- **Hasil Aktual:** `____________________` | **Status:** `[ ] Pass` / `[ ] Fail`

---

### `TC-09` — Dashboard Bulan Berjalan & Aksi Cepat
- **Prakondisi:** Login sebagai Admin; baru saja ada penambahan absensi & pembayaran dari `TC-05`–`TC-07`.
- **Data Uji:** N/A (bulan berjalan).
- **Langkah Pengujian:**
  1. Buka `/`, periksa urutan blok dari atas ke bawah.
  2. Klik tombol **Refresh** dan uji navigasi 3 tombol Aksi Cepat (*Catat Absensi*, *Pembayaran Baru*, *Estimasi Tarif*).
- **Hasil yang Diharapkan:**
  1. Urutan tampil: Aksi Cepat → Ringkasan AI → 4 KPI → Pemasukan/Minggu + Perlu Dicek → Tutor + Donut → Kepadatan Hari.
  2. Angka KPI & grafik langsung mencerminkan absensi/pembayaran terbaru.
- **Hasil Aktual:** `____________________` | **Status:** `[ ] Pass` / `[ ] Fail`

---

### `TC-10` — Laporan Keuangan & Export CSV
- **Prakondisi:** Login sebagai Admin di `/laporan`; tersedia data transaksi lintas bulan.
- **Data Uji:** `Periode = 6m` dan `Bulan Tertentu (2026-12)`, filter `Tutor`, `Jenis Les = Mapel`, `Lokasi = Rumah`, `Status = Hadir`.
- **Langkah Pengujian:**
  1. Ubah kombinasi filter satu per satu dan klik salah satu batang pada grafik *Pemasukan per bulan*.
  2. Klik **Export CSV** dan buka file `.csv` hasil unduhan.
- **Hasil yang Diharapkan:**
  1. 3 KPI, grafik bulanan, dan tabel/kartu *Detail sesi* berubah sesuai filter aktif.
  2. File `.csv` terunduh berisi baris data yang sama persis dengan filter aktif.
- **Hasil Aktual:** `____________________` | **Status:** `[ ] Pass` / `[ ] Fail`

---

### `TC-11` — Riwayat Sesi & Pembayaran (`/riwayat`)
- **Prakondisi:** Login sebagai Admin di `/riwayat`.
- **Data Uji:** Filter rentang tanggal, nama siswa/tutor, dan status pembayaran (`Lunas` / `Belum Bayar`).
- **Langkah Pengujian:**
  1. Terapkan filter multi-kriteria dan navigasi antar halaman paginasi.
  2. Klik **Export CSV**.
- **Hasil yang Diharapkan:**
  1. Daftar riwayat sesi & pembayaran tampil akurat sesuai filter dan paginasi berjalan lancar.
  2. File `.csv` terunduh tanpa error.
- **Hasil Aktual:** `____________________` | **Status:** `[ ] Pass` / `[ ] Fail`

---

### `TC-12` — CRUD Data Master (`/master/*`) & Soft-Deactivate
- **Prakondisi:** Login sebagai Admin.
- **Data Uji:** Data baru untuk **Tutor**, **Siswa**, **Tarif**, dan **Jadwal**; serta uji submit form dengan field wajib kosong.
- **Langkah Pengujian:**
  1. Uji tambah dan edit pada masing-masing tab Master (`Tutor`, `Siswa`, `Tarif`, `Jadwal`).
  2. Uji submit form dengan field wajib kosong.
  3. Lakukan nonaktifasi lunak (*soft-deactivate*) pada salah satu data siswa/tutor yang sudah memiliki riwayat transaksi.
- **Hasil yang Diharapkan:**
  1. Tambah dan edit tersimpan ke database; input kosong ditolak dengan pesan error jelas.
  2. Data yang di-*soft-deactivate* hilang dari dropdown aktif, namun riwayat sesi/pembayaran lamanya tetap utuh di `/laporan` dan `/riwayat`.
- **Hasil Aktual:** `____________________` | **Status:** `[ ] Pass` / `[ ] Fail`

---

### `TC-13` — Kalkulator Estimasi Tarif Mandiri (`/estimasi-tarif`)
- **Prakondisi:** Login sebagai Admin atau akses menu Estimasi Tarif.
- **Data Uji:**
  - Skenario A: `Calistung` + `Di Tempat Les`.
  - Skenario B: `Mapel` + `Di Tempat Pelajar` + `60 mnt` + `Sedang (5.5 km)`.
- **Langkah Pengujian:**
  1. Pilih Skenario A dan amati form serta hasil perhitungan.
  2. Ubah ke Skenario B, klik **Hitung Estimasi Tarif**.
- **Hasil yang Diharapkan:**
  1. Skenario A otomatis menyembunyikan durasi & jarak dan menampilkan tarif tetap `Rp 15.000` (tanpa baris kisaran).
  2. Skenario B menampilkan saran tarif (`Rp 30.000`), kisaran umum (`Rp 25.000 - Rp 35.000`), serta simulasi paket 8x dan 12x.
- **Hasil Aktual:** `____________________` | **Status:** `[ ] Pass` / `[ ] Fail`

---

### `TC-14` — AI Service Health Check & Keamanan `X-API-Key`
- **Prakondisi:** Layanan AI aktif di `https://guru-privat-ai-service.vercel.app/`.
- **Data Uji:** Tanpa header `X-API-Key`, header `X-API-Key: wrong-key`, dan header `X-API-Key` valid.
- **Langkah Pengujian:**
  1. Panggil `GET /health` tanpa header `X-API-Key`.
  2. Panggil `POST /predict-fee` tanpa `X-API-Key`.
  3. Panggil `POST /predict-fee` dengan `X-API-Key: wrong-key`.
- **Hasil yang Diharapkan:**
  1. `GET /health` mengembalikan `200 OK` dengan `{"status": "awake", "model_loaded": true, "auth_enabled": true}`.
  2. Tanpa key ditolak `401 Unauthorized`; key salah ditolak `403 Forbidden`.
- **Hasil Aktual:** `____________________` | **Status:** `[ ] Pass` / `[ ] Fail`

---

### `TC-15` — AI Service Validasi Kombinasi (`422`) & 4 Zona Jarak
- **Prakondisi:** Header `X-API-Key` valid.
- **Data Uji:**
  - Invalid: `{"jenis_les":"Calistung","lokasi_les":"Rumah","durasi_menit":90,"jarak_km":5.5}` dan `{"jenis_les":"Mapel","lokasi_les":"Tempat","durasi_menit":60,"jarak_km":5.0}`.
  - Valid 4 zona (`Mapel`, `Rumah`, `60 mnt`): `jarak_km` = `2.0`, `5.5`, `11.0`, `16.0`.
- **Langkah Pengujian:**
  1. Kirim kedua payload invalid ke `POST /predict-fee`.
  2. Kirim keempat payload zona jarak ke `POST /predict-fee`.
- **Hasil yang Diharapkan:**
  1. Kedua payload invalid ditolak HTTP `422 Unprocessable Entity` dengan pesan error bahasa Indonesia.
  2. Keempat zona mengembalikan `200 OK`; khusus `jarak_km: 16.0` (`> 14 km`), field `explanation` menyertakan catatan pembicaraan tambahan uang bensin.
- **Hasil Aktual:** `____________________` | **Status:** `[ ] Pass` / `[ ] Fail`

---

### `TC-16` — Ringkasan Bisnis AI, Cache Fingerprint, & Fallback
- **Prakondisi:** Login sebagai Admin di Dashboard `/`.
- **Data Uji:** Payload normal (`periode: "2026-10"`), payload kosong (`sesi_hadir: 0, total_pemasukan: 0`), serta simulasi AE dimatikan / timeout.
- **Langkah Pengujian:**
  1. Klik **Buat Ringkasan AI Sekarang**, lalu cek **Lihat Riwayat AI**.
  2. Tanpa mengubah data absensi/pembayaran, periksa status tombol ringkasan.
  3. Uji endpoint `POST /ai-summary` saat `sesi_hadir = 0` dan saat koneksi ke layanan AE diputus/timeout.
- **Hasil yang Diharapkan:**
  1. Ringkasan tampil 2–3 kalimat teks polos tanpa markdown (`**`), menyebut bulan dalam bahasa Indonesia (`Oktober 2026`), dan tersimpan di `ai_summary_history`.
  2. Tombol menjadi nonaktif (*Ringkasan sudah terbaru*) hingga ada perubahan data.
  3. Saat data `0` atau AE mati/timeout, sistem tetap mengembalikan `200 OK` dengan `source: "fallback"` dan teks bahasa Indonesia yang rapi.
- **Hasil Aktual:** `____________________` | **Status:** `[ ] Pass` / `[ ] Fail`

---

### `TC-17` — Dokumentasi Interaktif Swagger UI (`/docs`)
- **Prakondisi:** Browser dapat mengakses `https://guru-privat-ai-service.vercel.app/docs`.
- **Data Uji:** `X-API-Key` valid dan payload `{"jenis_les":"Mapel","lokasi_les":"Rumah","durasi_menit":60,"jarak_km":5.5}`.
- **Langkah Pengujian:**
  1. Buka `/docs`, klik tombol **Authorize**, masukkan `X-API-Key`.
  2. Buka `POST /predict-fee` → klik **Try it out** → **Execute**.
- **Hasil yang Diharapkan:**
  1. Seluruh skema endpoint (`/health`, `/predict-fee`, `/ai-summary`) tampil di Swagger UI.
  2. Eksekusi langsung mengembalikan respons `200 OK` sesuai skema OpenAPI.
- **Hasil Aktual:** `____________________` | **Status:** `[ ] Pass` / `[ ] Fail`

---

### `TC-18` — Responsivitas Mobile (`320px` / `390px`) & Desktop (`>= 1280px`)
- **Prakondisi:** Aplikasi terbuka di Chrome DevTools / perangkat fisik.
- **Data Uji:** Viewport `390x844`, `320x568`, dan `1280x800`.
- **Langkah Pengujian:**
  1. Buka seluruh halaman utama di viewport mobile (`390x844` dan `320x568`).
  2. Buka seluruh halaman utama di viewport desktop (`>= 1280px`).
- **Hasil yang Diharapkan:**
  1. Mobile: navigasi memakai drawer hamburger, tabel berubah menjadi kartu, target sentuh `>= 44px`, input berukuran `16px` (tidak memicu zoom otomatis di iOS), dan tidak ada *horizontal scroll*.
  2. Desktop: sidebar kiri tetap tanpa header bar atas.
- **Hasil Aktual:** `____________________` | **Status:** `[ ] Pass` / `[ ] Fail`

---

### `TC-19` — Konsistensi Bahasa Indonesia & Isolasi Secret
- **Prakondisi:** Build produksi frontend selesai (`npm run build --prefix frontend`).
- **Data Uji:** Seluruh label UI, format nominal, nama hari, pesan error, dan hasil bundle JS di `frontend/dist/`.
- **Langkah Pengujian:**
  1. Periksa format mata uang (`Rp`), nama hari (`Senin`–`Minggu`), dan pesan error validasi di UI.
  2. Lakukan pencarian string `AI_API_SECRET` atau nilai secret pada file hasil build frontend.
- **Hasil yang Diharapkan:**
  1. Seluruh teks antarmuka dan pesan error konsisten berbahasa Indonesia.
  2. `AI_API_SECRET` tidak ditemukan di bundle frontend (tersimpan eksklusif di backend).
- **Hasil Aktual:** `____________________` | **Status:** `[ ] Pass` / `[ ] Fail`
