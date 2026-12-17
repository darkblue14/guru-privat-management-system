# Panduan Environment Demo (DB Terpisah, URL Demo) & Aturan Kanal Terbatas

Dokumen ini menjadi *blueprint* langkah demi langkah untuk menjawab permintaan tim mengenai pemisahan **Database Demo vs Database Utama** serta pemenuhan aturan submission:
> *"Jika aplikasi memerlukan login, jelaskan mekanisme memperoleh akses akun demo melalui **kanal terbatas**."*

---

## 1. Kenapa Harus DB Terpisah?
Saat penilai/reviewer Capstone atau peserta presentasi menguji aplikasi (mencatat absensi baru, melunasi tagihan, mengubah data master, atau mengganti profil/sandi akun demo), data pada database akan berubah. Memisahkan **DB Demo** dari **DB Utama** menjamin data operasional UMKM sesungguhnya tetap bersih.

```text
[Lingkungan Utama / Real]
  Frontend Utama ──► Backend Utama ──► PostgreSQL Utama (Data Asli UMKM)

[Lingkungan Demo]
  Frontend Demo  ──► Backend Demo  ──► PostgreSQL Demo (Data Seed + Akun Demo)
```

---

## 2. Langkah Menyiapkan Database & URL Demo

### Langkah 1 — Buat Database PostgreSQL Baru Khusus Demo
1. Buka dashboard **Supabase** atau **Neon** dan buat 1 project/database baru (misal beri nama `guru-privat-demo`).
2. Salin `DATABASE_URL` (connection pooling) dan `DIRECT_URL` (koneksi langsung untuk migrasi Prisma) dari project demo tersebut.

### Langkah 2 — Migrasi & Seed Database Demo dari Lokal
Buka terminal di folder `backend/` (pastikan sementara `.env` lokal memakai `DATABASE_URL` & `DIRECT_URL` milik **DB Demo**, atau set lewat environment terminal sebelum menjalankan perintah):

```powershell
cd backend

# 1. Terapkan seluruh tabel dan relasi terbaru ke DB Demo
npx prisma migrate deploy

# 2. Isi data awal (tutor, siswa, tarif, jadwal, sesi, pembayaran)
npx prisma db seed

# 3. Buat 2 akun demo (Admin Demo & Tutor Demo) tanpa menyentuh data lain
npm run seed:demo
```

*(Catatan: `npm run seed:demo` menjalankan `backend/scripts/seed-demo-accounts.js`. Nilai default email/password dapat dilihat di file skrip tersebut atau disesuaikan lewat environment variable `DEMO_ADMIN_EMAIL`, `DEMO_ADMIN_PASSWORD`, `DEMO_TUTOR_EMAIL`, `DEMO_TUTOR_PASSWORD` sebelum menjalankan skrip.)*

Jika setelah demo database terasa berantakan dan ingin direset ulang ke kondisi awal, cukup jalankan ulang `npx prisma db seed` + `npm run seed:demo` pada DB Demo.

### Langkah 3 — Deploy URL Demo (Opsi A: URL Publik Terpisah)
Gunakan opsi ini jika penilai Capstone mengakses aplikasi secara langsung lewat internet:

1. **Backend Demo (Render — Web Service ke-2):**
   - Hubungkan repo GitHub yang sama, `Root Directory`: `backend`.
   - `Build Command`: `npm install && npx prisma generate`
   - `Start Command`: `npm start`
   - Environment Variables:
     - `NODE_ENV=production`
     - `DATABASE_URL` & `DIRECT_URL` → arahkan ke **DB Demo**
     - `FRONTEND_ORIGIN` → isi dengan **URL Frontend Demo** (mis. `https://demo-guru-privat.pages.dev`)
     - `AUTH_TOKEN_SECRET` → minimal 32 karakter acak (berbeda dari production lebih baik)
     - `AE_API_BASE_URL`, `AI_API_SECRET`, `AI_MOCK_MODE` → samakan dengan konfigurasi AI tim AE.
2. **Frontend Demo (Cloudflare Pages / Netlify — Project ke-2):**
   - Hubungkan repo GitHub yang sama, `Root Directory`: `frontend`.
   - `Build Command`: `npm run build`, `Output Directory`: `dist`.
   - Environment Variable: `VITE_API_BASE_URL` = `https://<url-backend-demo>.onrender.com/api/v1`.

*(Alternatif Opsi B — Demo Lokal: jika demo hanya ditunjukkan lewat video/presentasi live, cukup jalankan `npm run dev` di laptop dengan `backend/.env` diarahkan ke DB Demo).*

---

## 3. Aturan "Kanal Terbatas" untuk Akun Demo

**Larangan Wajib:**
- **Jangan** menulis email & password akun demo secara terbuka di `README.md` GitHub publik.
- **Jangan** meletakkan tombol "Auto-fill password demo" atau teks kredensial di halaman `/login` frontend.

**Yang Harus Dilakukan:**
1. Tambahkan penjelasan mekanisme akses di `README.md` publik (gunakan draf di Bagian 4 di bawah).
2. Kirimkan kredensial demo (Email + Password Admin Demo & Tutor Demo) **hanya melalui kanal terbatas**, misalnya:
   - Kolom **Catatan / Deskripsi Submission** pada platform resmi Dicoding / Asah (yang hanya dapat dibaca oleh tim penilai), atau
   - Email / pesan langsung resmi dari PIC tim kepada penilai/mitra.

---

## 4. Draf Siap Tempel untuk `README.md` (Publik)

Salin bagian berikut ke dalam `README.md` di root repositori (tidak mengandung password sensitif):

```markdown
## Akses Akun Demo (Lingkungan Uji)

Aplikasi ini menerapkan autentikasi berbasis sesi (`ADMIN` dan `TUTOR`) serta menyediakan dua peran demo untuk keperluan evaluasi:

1. **Akun Admin (`ADMIN`)** — akses penuh ke Dashboard, Laporan, Absensi, Pembayaran, Riwayat, Estimasi Tarif, dan Data Master.
2. **Akun Tutor (`TUTOR`)** — akses ke Jadwal Mengajar, Absensi + Estimasi Tarif per sesi, dan Pembayaran khusus siswa binaannya.

### Mekanisme Memperoleh Kredensial Demo (Kanal Terbatas)
Demi keamanan sistem dan perlindungan data mitra, kredensial akun demo **tidak dipublikasikan secara terbuka di repositori ini**. Penguji / reviewer Capstone dapat memperoleh akses akun demo melalui salah satu kanal terbatas berikut:
- **Catatan Pengumpulan Resmi (Submission Note):** Kredensial akun demo Admin dan Tutor telah dilampirkan langsung pada formulir catatan *submission* resmi program Asah / Dicoding yang hanya dapat diakses oleh reviewer.
- **Permintaan via Kontak PIC Tim:** Jika memerlukan reset atau kredensial baru, silakan hubungi PIC Fullstack melalui email resmi tim pada dokumen submission dengan subjek `[Request Demo Account - Tim A26-CS295]`.
```

---

## 5. Template Catatan Submission Privat (Hanya untuk Form Penilaian)

Isi bagian dalam kurung siku `[...]` di bawah ini lalu tempel di kolom catatan privat platform submission (bukan di GitHub):

```text
Tautan Demo Aplikasi (Tim A26-CS295 - Guru Privat):
- URL Aplikasi Demo : [https://...]
- URL API Health    : [https://.../api/v1/health]
*(Catatan: Layanan backend & AI menggunakan free-tier sehingga membutuhkan waktu ±30–50 detik pada akses pertama untuk bangun dari mode sleep.)*

Akun Demo untuk Pengujian (Lingkungan DB Demo Terpisah):
1. Role Admin:
   - Email    : [admin.demo@guruprivat.id]
   - Password : [isi password akun demo admin]
2. Role Tutor:
   - Email    : [tutor.demo@guruprivat.id]
   - Password : [isi password akun demo tutor]

Alur Pengujian Singkat:
- Login Admin → cek Dashboard bulan berjalan → buka menu Laporan untuk filter multi-kriteria & Export CSV → coba Absensi / Pembayaran (bottom sheet pilih sesi) / Estimasi Tarif.
- Login Tutor → cek Jadwal → catat Absensi & atur tarif dengan Estimasi AI → catat Pembayaran siswa binaan → verifikasi perubahan muncul di Dashboard/Laporan Admin.
```
