# Paket Dokumen Capstone — Guru Privat (`A26-CS295`)

Folder ini berisi seluruh dokumen siap pakai & *blueprint* operasional untuk **Fullstack Developer** (dokumentasi teknis, desain UI/UX, penyiapan URL/DB Demo + aturan kanal terbatas, pengujian QA, dan pelaksanaan UAT bersama mitra UMKM).

## Daftar Dokumen di Folder Ini

| No | File | Isi & Kegunaan | Status |
|---|---|---|---|
| 01 | [01_SRS_Guru_Privat.md](./01_SRS_Guru_Privat.md) | **Software Requirements Specification (SRS)** lengkap mencakup kebutuhan fungsional Admin & Tutor, non-fungsional, UI/UX, serta perubahan basis data terbaru. | Siap pakai (selaras kode terkini) |
| 02 | [02_SITEMAP_DAN_PALET_UIUX.md](./02_SITEMAP_DAN_PALET_UIUX.md) | **Blueprint UI/UX**: Sitemap Admin & Tutor, palet warna hijau hutan + hex, skala kelengkungan sudut seragam, komponen, dan aturan responsif mobile-first. | Siap pakai |
| 03 | [03_PANDUAN_DEPLOY_DEMO_DAN_KANAL_TERBATAS.md](./03_PANDUAN_DEPLOY_DEMO_DAN_KANAL_TERBATAS.md) | Panduan langkah demi langkah membuat **DB Demo terpisah + URL Demo**, draf teks untuk `README.md` (sesuai syarat **kanal terbatas**), dan template catatan *submission* untuk reviewer. | Blueprint siap eksekusi |
| 04a | [04a_UNIT_TEST.md](./04a_UNIT_TEST.md) | **Laporan Unit Test**: pengujian unit terisolasi untuk build frontend, validator Joi backend, validator Pydantic, logika tarif, & model ML. | Terisi sebagian + daftar uji unit |
| 04b | [04b_INTEGRATION_TEST.md](./04b_INTEGRATION_TEST.md) | **Laporan Integration Test**: pengujian integrasi Backend Express ↔ PostgreSQL/Prisma dan Backend Express ↔ AI Service FastAPI. | Terisi sebagian + daftar uji integrasi |
| 05 | [05_PANDUAN_DAN_BERITA_ACARA_UAT.md](./05_PANDUAN_DAN_BERITA_ACARA_UAT.md) | **Panduan & Berita Acara UAT**: lembar tugas uji coba untuk **Mbak Nella (Admin)** dan **Tutor**, daftar konfirmasi aturan bisnis, kuesioner kepuasan, dan form persetujuan (*sign-off*). | Siap dipakai saat sesi UAT |
| 06 | [06_TEST_CASES_APLIKASI.md](./06_TEST_CASES_APLIKASI.md) | **Dokumen Test Case Pengujian Aplikasi (App Testing)**: 19 skenario uji end-to-end (`TC-01`–`TC-19`) lengkap dengan prakondisi, data uji, langkah pengujian, dan hasil yang diharapkan. | Siap pakai untuk eksekusi |
| 07 | [07_LAPORAN_HASIL_AKHIR_PROYEK.md](./07_LAPORAN_HASIL_AKHIR_PROYEK.md) | **Laporan Hasil Akhir Proyek**: ringkasan Status Akhir & Perubahan Proyek dibandingkan rencana awal serta rekap hasil pengujian aplikasi & komponen pendukung. | Siap pakai (tinggal lengkapi bukti UAT/browser) |
| 08 | [08_LAPORAN_HASIL_PENGUJIAN_LENGKAP.md](./08_LAPORAN_HASIL_PENGUJIAN_LENGKAP.md) | **Laporan Hasil Pengujian Lengkap (Web App & AI Service)**: rekap hasil aktual dari `Testing_Guru_Privat_A26-CS295_updated (1).xlsx` (38 Pass, 2 Fail) + hasil 23/23 automated tests AI Service. | Terisi sesuai hasil uji aktual |

---

## Urutan Kerja yang Disarankan

1. **Siapkan Demo Environment (`03_PANDUAN_DEPLOY_DEMO_DAN_KANAL_TERBATAS.md`)**
   - Buat database demo terpisah, jalankan migrasi + seed + `npm run seed:demo`, lalu deploy URL demo (atau siapkan demo lokal ke DB demo).
   - Tempel draf bagian *"Akses Akun Demo"* ke `README.md` root (tanpa menuliskan password secara terbuka di repo publik).
2. **Jalankan Unit Test, Integration Test, & Test Case (`04a_UNIT_TEST.md`, `04b_INTEGRATION_TEST.md`, `06_TEST_CASES_APLIKASI.md`)**
   - Jalankan unit test & integration test teknis, lalu uji seluruh skenario aplikasi di browser Desktop & Mobile (`390px`), isi status `Pass/Fail`, dan simpan tangkapan layar ke subfolder `screenshots/`.
3. **Lakukan UAT Bersama Mbak Nella & Perwakilan Tutor (`05_PANDUAN_DAN_BERITA_ACARA_UAT.md`)**
   - Bangunkan server backend & layanan AI 5 menit sebelum sesi dimulai, jalankan skenario tugas, catat umpan balik & dokumentasi foto/chat persetujuan.
4. **Ekspor ke PDF / Google Docs (jika diperlukan untuk submission)**
   - Semua file berformat Markdown standar dengan tabel GFM sehingga mudah dibuka di VS Code, Google Docs, Notion, atau diekspor menjadi PDF.
