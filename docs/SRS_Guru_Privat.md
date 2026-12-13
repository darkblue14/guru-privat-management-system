# Software Requirements Specification (SRS)
**Sistem Manajemen & Monitoring Keuangan Guru Privat** — versi 1.0 (draf, ikut IEEE 830 ringkas)

## 1. Pendahuluan
**Tujuan:** menetapkan kebutuhan fungsional & non-fungsional sistem untuk pengelola (Admin) dan Tutor.
**Lingkup:** pencatatan absensi, pembayaran, master data, dashboard keuangan, riwayat/ekspor, estimasi tarif (ML), ringkasan AI. Di luar lingkup: payment gateway, penggajian otomatis, bot WhatsApp, GPS/biometrik.
**Pengguna:** Admin (pengelola, Mbak Nella) dan Tutor (8 orang). Dipakai terutama lewat browser HP.
**Teknologi:** React + Vite + Tailwind + Recharts; Node.js/Express + Joi + Prisma; PostgreSQL; layanan AI (FastAPI).

## 2. Deskripsi Umum
| Aktor | Hak akses |
|---|---|
| Admin | Seluruh modul |
| Tutor | Jadwal & absensi miliknya sendiri (lihat bagian 3.2) |
Asumsi: autentikasi berbasis cookie sesi; tutor mendaftar dengan kode undangan; semua teks UI berbahasa Indonesia.

## 3. Kebutuhan Fungsional

### 3.1 Umum
| ID | Kebutuhan | Status |
|---|---|---|
| FR-01 | Login email+password, logout, sesi cookie | ✅ Ada |
| FR-02 | Pembatasan akses per peran (ADMIN/TUTOR) | ✅ Ada |
| FR-03 | Registrasi tutor via kode undangan | ✅ Ada |
| FR-04 | Navigasi hamburger responsif | ✅ Ada |

### 3.2 Modul Tutor
| ID | Kebutuhan | Status |
|---|---|---|
| FR-T01 | Tutor melihat daftar jadwal aktif miliknya (`GET /tutor/schedules`) | ✅ Ada |
| FR-T02 | Tutor mencatat absensi (Hadir/Izin/Libur + catatan) hanya untuk jadwal miliknya (`GET/POST /tutor/attendance`) | ✅ Ada |
| FR-T03 | Tutor melihat riwayat absensinya sendiri | ❌ Belum |
| FR-T04 | Tutor melihat daftar siswa binaannya (read-only) | ❌ Belum |
| FR-T05 | Tutor mencatat sesi tambahan di luar jadwal | ❌ Belum |
| FR-T06 | Tutor melihat rekap sesi bulan berjalan (jumlah Hadir/Izin) | ❌ Belum |
| FR-T07 | Tutor mengubah password / profil | ❌ Belum |
| FR-T08 | Admin menyetujui/menonaktifkan akun tutor & membuat kode undangan dari UI | ❌ Belum (via data master) |
Catatan: Tutor tidak boleh melihat data keuangan (pembayaran, dashboard) — dijaga di backend.

### 3.3 Modul Admin
| ID | Kebutuhan | Status |
|---|---|---|
| FR-A01 | Dashboard: 4 KPI, grafik tren pemasukan, kepadatan hari, komposisi, breakdown, peringatan anomali, filter tutor/jenis/area, refresh data | ✅ Ada |
| FR-A02 | Aksi cepat (absensi, pembayaran, estimasi tarif) di awal Dashboard | ✅ Ada |
| FR-A03 | Absensi harian: per jadwal, massal, sesi tambahan | ✅ Ada |
| FR-A04 | Pembayaran Bulanan/Harian, nominal otomatis (dapat diedit), metode Transfer/Cash | ✅ Ada |
| FR-A05 | Riwayat sesi & pembayaran + filter + Export CSV | ✅ Ada |
| FR-A06 | CRUD master Tutor, Siswa, Tarif, Jadwal (nonaktifkan, bukan hapus) | ✅ Ada |
| FR-A07 | Estimasi tarif (ML) + paket 8x/12x | ✅ Ada |
| FR-A08 | Ringkasan AI 1-klik + riwayat tersimpan + fallback | ✅ Ada |

## 4. Kebutuhan Non-Fungsional
| ID | Kebutuhan |
|---|---|
| NFR-01 Performa | Halaman utama interaktif < 3 dtk di HP kelas menengah (4G); halaman dimuat per kebutuhan (code-splitting); skeleton loading saat data belum tiba; tanpa blur/gradient berat |
| NFR-02 Keamanan | Cookie HttpOnly, validasi Joi di semua POST/PUT, cek peran & origin, kredensial AI hanya di server |
| NFR-03 Kegunaan | Mobile-first, target sentuh ≥ 44 px, kontras teks ≥ 4.5:1, input berborder jelas |
| NFR-04 Keandalan | Simpan massal transaksional; layanan AI timeout 12 dtk dengan fallback |
| NFR-05 Kompatibilitas | Chrome/Edge/Safari 2 versi terakhir, layar 320 px ke atas |
| NFR-06 Bahasa | Semua label, pesan error, format Rp, nama hari berbahasa Indonesia |

## 5. Kebutuhan Antarmuka (UI/UX)
| ID | Kebutuhan |
|---|---|
| UI-01 | Gaya visual: hijau hutan, latar `#EEF1EF`, kartu putih `rounded-3xl`, tombol pil — rinci di `docs/SITEMAP_DAN_PALET.md` |
| UI-02 | Navigasi hamburger (drawer) di semua ukuran layar; header pil melayang |
| UI-03 | Dashboard berurutan: Aksi Cepat → KPI → Ringkasan AI → Grafik (tombol Refresh) → Perlu Dicek |
| UI-04 | Grafik: pil per hari, area tren, gauge kehadiran, donut komposisi; data kosong memakai arsir |
| UI-05 | Skeleton loading pada semua area data; halaman dimuat per kebutuhan |
| UI-06 | Mobile-first: 1 kolom < 640 px, tabel master tampil sebagai kartu, tanpa scroll horizontal |
| UI-07 | Input putih solid + border jelas; font input 16 px di HP |
| UI-08 | Tidak menggunakan blur/backdrop-filter dan animasi berat |

## 5.1 Antarmuka Sistem
- UI: lihat `docs/SITEMAP_DAN_PALET.md`.
- API: `/api/v1` — auth, tutor, absensi, pembayaran, riwayat, dashboard, ai, master (`tutors`, `siswa`, `tarif`, `jadwal`), health.

## 6. Prioritas Pengembangan Berikutnya (usulan)
1. FR-T03 + FR-T06 (riwayat & rekap tutor) — paling sering dibutuhkan tutor.
2. FR-T05 (sesi tambahan) dan FR-T04 (daftar siswa).
3. FR-T07, FR-T08.

## 7. Kriteria Penerimaan
- Tutor A tidak dapat melihat/mengubah absensi tutor B (uji 403).
- Admin menyimpan 1 absensi + 1 pembayaran → KPI Dashboard berubah setelah Refresh.
- Dashboard di viewport 390 px: tanpa scroll horizontal; skeleton tampil saat loading.
