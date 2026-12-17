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
| Tutor | Jadwal, absensi (termasuk sesi tambahan & tarif sesi), estimasi tarif, dan catat pembayaran khusus siswa binaannya sendiri (lihat bagian 3.2) |
Asumsi: autentikasi berbasis cookie sesi; tutor mendaftar dengan kode undangan; semua teks UI berbahasa Indonesia.

## 3. Kebutuhan Fungsional

### 3.1 Umum
| ID | Kebutuhan | Status |
|---|---|---|
| FR-01 | Login email+password, logout, sesi cookie | ✅ Ada |
| FR-02 | Pembatasan akses per peran (ADMIN/TUTOR) | ✅ Ada |
| FR-03 | Registrasi tutor via kode undangan | ✅ Ada |
| FR-04 | Navigasi sidebar persisten di desktop & hamburger drawer di mobile | ✅ Ada |
| FR-05 | Pengaturan profil mandiri (ubah nama, email login dengan konfirmasi password, dan ganti password minimal 12 karakter) untuk Admin & Tutor (`PATCH /auth/profile`, `PATCH /auth/password`) | ✅ Ada |

### 3.2 Modul Tutor
| ID | Kebutuhan | Status |
|---|---|---|
| FR-T01 | Tutor melihat daftar jadwal aktif miliknya (`GET /tutor/schedules`) | ✅ Ada |
| FR-T02 | Tutor mencatat absensi (Hadir/Izin/Libur + tarif sesi + tipe/tempat belajar + catatan) hanya untuk jadwal miliknya (`GET/POST /tutor/attendance`) | ✅ Ada |
| FR-T03 | Tutor melihat riwayat absensinya sendiri | ❌ Belum |
| FR-T04 | Tutor melihat daftar siswa binaannya (read-only) | ✅ Ada (dipakai di alur pembayaran & sesi tambahan via `GET /tutor/students`) |
| FR-T05 | Tutor mencatat sesi tambahan di luar jadwal (`POST /tutor/attendance/extra`) | ✅ Ada |
| FR-T06 | Tutor melihat rekap sesi bulan berjalan (jumlah Hadir/Izin) | ❌ Belum |
| FR-T07 | Tutor mengubah nama, email login, dan password sendiri (`/tutor/profil`) | ✅ Ada |
| FR-T08 | Admin menyetujui/menonaktifkan akun tutor & membuat kode undangan dari UI | ❌ Belum (via data master) |
| FR-T09 | Tutor mencatat pembayaran siswa binaannya (`GET /tutor/payments/unpaid-sessions`, `POST /tutor/payments`) dengan alur pilih sesi (bottom sheet di HP / overlay di desktop) | ✅ Ada |
| FR-T10 | Tutor menghitung estimasi tarif sesi via ML AE (`POST /tutor/predict-fee`) langsung di alur absensi | ✅ Ada |
Catatan: Tutor tidak boleh melihat Dashboard keuangan/rekap keseluruhan maupun data siswa/pembayaran tutor lain — dijaga ketat di backend.

### 3.3 Modul Admin
| ID | Kebutuhan | Status |
|---|---|---|
| FR-A01 | Dashboard bulan berjalan (tanpa filter): Aksi Cepat, 4 KPI (Pemasukan, Sesi terlaksana, Kehadiran, Murid aktif), Pemasukan per Minggu (W1–W5 + puncak), Perlu Dicek (peringatan anomali), Tutor Teratas, Donut Jenis Les & Tempat Belajar, Ringkasan AI, dan Kepadatan Hari. Memanfaatkan ruang horizontal di desktop dan stacking di mobile | ✅ Ada |
| FR-A10 | Halaman Laporan (`/laporan`): filter lengkap (Periode 3/6/12 bulan atau bulan tertentu, Tutor, Jenis Les, Lokasi, Status), 3 KPI, grafik Pemasukan per bulan, tabel/kartu Detail sesi berpaginasi, dan Export CSV (`GET /laporan`, `GET /laporan/export`) | ✅ Ada |
| FR-A02 | Aksi cepat (absensi, pembayaran, estimasi tarif) di awal Dashboard | ✅ Ada |
| FR-A03 | Absensi harian: per jadwal, massal, sesi tambahan; setiap sesi menyimpan tarif (`tarif_dipakai`), tipe (`jenis_les`), dan tempat belajar (`lokasi_les`) sendiri serta dapat dibantu Estimasi AI inline | ✅ Ada |
| FR-A04 | Pembayaran per sesi: pilih siswa → pilih sesi Hadir yang belum dibayar (filter tipe pembelajaran & rentang tanggal, filter langsung memilih otomatis) → nominal = jumlah tarif tiap sesi → metode Transfer/Cash. Tipe Harian/Bulanan dihapus; tanpa keringanan | ✅ Ada |
| FR-A09 | Satu sesi hanya dapat dibayar sekali; sesi yang sudah dibayar tidak dapat diubah absensinya | ✅ Ada |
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
| UI-01 | Gaya visual: hijau hutan, latar `#EEF1EF`, skala sudut seragam (`rounded-2xl` kartu/modal, `rounded-xl` tombol/input/select/nav, `rounded-full` badge/avatar/switch) — rinci di `docs/SITEMAP_DAN_PALET.md` |
| UI-02 | Navigasi sidebar tetap di desktop (≥ lg) tanpa header bar atas; hamburger drawer + header ringkas di mobile/tablet (< lg) tanpa bottom dock |
| UI-03 | Dashboard menampilkan bulan berjalan tanpa filter (urutan: Aksi Cepat → Ringkasan AI → 4 KPI → Pemasukan/Minggu + Perlu Dicek → Tutor/Jenis/Lokasi → Kepadatan Hari), horizontal di desktop & stacking di mobile; seluruh filter berada di menu Laporan |
| UI-04 | Grafik: pil per hari, area tren, gauge kehadiran, donut komposisi; data kosong memakai arsir |
| UI-05 | Skeleton loading pada semua area data; halaman dimuat per kebutuhan |
| UI-06 | Mobile-first: 1 kolom < 640 px, tabel master tampil sebagai kartu, tanpa scroll horizontal |
| UI-07 | Input putih solid + border jelas; font input 16 px di HP |
| UI-08 | Tidak menggunakan blur/backdrop-filter dan animasi berat |
| UI-09 | Pemilih sesi pembayaran: bottom sheet (naik dari bawah) di HP, overlay dialog di tengah pada desktop (≥ md); berisi filter tipe pembelajaran + rentang tanggal yang langsung memilih otomatis seluruh sesi hasil filter |

## 5.1 Antarmuka Sistem
- UI: lihat `docs/SITEMAP_DAN_PALET.md`.
- API: `/api/v1` — auth, tutor, absensi, pembayaran, riwayat, dashboard, ai, master (`tutors`, `siswa`, `tarif`, `jadwal`), health.

## 6. Prioritas Pengembangan Berikutnya (usulan)
1. FR-T03 + FR-T06 (riwayat & rekap sesi bulanan khusus tutor).
2. FR-T08 (kelola undangan tutor dari UI Admin).

## 7. Kriteria Penerimaan
- Tutor A tidak dapat melihat/mengubah absensi tutor B (uji 403).
- Admin menyimpan 1 absensi + 1 pembayaran → KPI Dashboard berubah setelah Refresh.
- Dashboard di viewport 390 px: tanpa scroll horizontal; skeleton tampil saat loading.

## 8. Perubahan Basis Data (Tarif per Sesi & Pembayaran Berbasis Sesi)
| Perubahan | Rincian |
|---|---|
| `sesi.bayar_id` (baru, nullable, FK → `pembayaran.bayar_id`, indeks) | `NULL` = belum dibayar; terisi otomatis saat sesi dibayar dalam satu transaksi |
| `sesi.jenis_les` & `sesi.lokasi_les` (baru, nullable) | Menyimpan tipe & tempat belajar khusus sesi tersebut jika berbeda dari profil siswa; data lama DS tetap valid (fallback ke profil siswa) |
| `sesi.tarif_dipakai` (kolom lama) | Kini dapat diisi/diubah saat catat sesi (termasuk dari hasil Estimasi AI), default tetap `siswa.tarif` |
| `pembayaran.periode` | Kolom dipertahankan demi kompatibilitas data historis & DS; pembayaran baru otomatis bernilai `'Sesi'` (default) |
| `pembayaran.nominal` | Dihitung penuh di server = `Σ sesi.tarif_dipakai` dari `sesi_ids` terpilih (asumsi tanpa keringanan) |
| Endpoint baru | Admin: `GET /pembayaran/sesi-belum-bayar`, `POST /pembayaran` (`sesi_ids[]`). Tutor: `GET /tutor/students`, `POST /tutor/attendance/extra`, `POST /tutor/predict-fee`, `GET /tutor/payments/unpaid-sessions`, `POST /tutor/payments` |
| Migrasi & backfill | `backend/prisma/migrations/20261214100000_link_sesi_to_pembayaran/migration.sql` + skrip opsional `backend/scripts/backfill-sesi-bayar.js` |
