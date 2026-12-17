# Paket Dokumen Capstone — Guru Privat (`A26-CS295`)

Folder ini berisi seluruh dokumen siap pakai & *blueprint* operasional untuk **Fullstack Developer** (dokumentasi teknis, desain UI/UX, penyiapan URL/DB Demo + aturan kanal terbatas, pengujian QA, dan pelaksanaan UAT bersama mitra UMKM).

## Daftar Dokumen di Folder Ini

| No | File | Isi & Kegunaan | Status |
|---|---|---|---|
| 01 | [01_SRS_Guru_Privat.md](./01_SRS_Guru_Privat.md) | **Software Requirements Specification (SRS)** lengkap mencakup kebutuhan fungsional Admin & Tutor, non-fungsional, UI/UX, serta perubahan basis data terbaru. | Siap pakai (selaras kode terkini) |
| 02 | [02_SITEMAP_DAN_PALET_UIUX.md](./02_SITEMAP_DAN_PALET_UIUX.md) | **Blueprint UI/UX**: Sitemap Admin & Tutor, palet warna hijau hutan + hex, skala kelengkungan sudut seragam, komponen, dan aturan responsif mobile-first. | Siap pakai |
| 03 | [03_PANDUAN_DEPLOY_DEMO_DAN_KANAL_TERBATAS.md](./03_PANDUAN_DEPLOY_DEMO_DAN_KANAL_TERBATAS.md) | Panduan langkah demi langkah membuat **DB Demo terpisah + URL Demo**, draf teks untuk `README.md` (sesuai syarat **kanal terbatas**), dan template catatan *submission* untuk reviewer. | Blueprint siap eksekusi |
| 04 | [04_LAPORAN_HASIL_UJI_QA.md](./04_LAPORAN_HASIL_UJI_QA.md) | **Laporan Hasil Uji (QA)**: rangkuman cek teknis yang sudah terverifikasi + matriks uji fungsional, negatif, keamanan RBAC, dan responsif HP untuk diisi hasil akhir & *screenshot*. | Terisi sebagian + template cek browser |
| 05 | [05_PANDUAN_DAN_BERITA_ACARA_UAT.md](./05_PANDUAN_DAN_BERITA_ACARA_UAT.md) | **Panduan & Berita Acara UAT**: lembar tugas uji coba untuk **Mbak Nella (Admin)** dan **Tutor**, daftar konfirmasi aturan bisnis, kuesioner kepuasan, dan form persetujuan (*sign-off*). | Siap dipakai saat sesi UAT |

---

## Urutan Kerja yang Disarankan

1. **Siapkan Demo Environment (`03_PANDUAN_DEPLOY_DEMO_DAN_KANAL_TERBATAS.md`)**
   - Buat database demo terpisah, jalankan migrasi + seed + `npm run seed:demo`, lalu deploy URL demo (atau siapkan demo lokal ke DB demo).
   - Tempel draf bagian *"Akses Akun Demo"* ke `README.md` root (tanpa menuliskan password secara terbuka di repo publik).
2. **Jalankan Pengujian Teknis & Lengkapi Bukti (`04_LAPORAN_HASIL_UJI_QA.md`)**
   - Uji seluruh skenario di browser Desktop & Mobile (`390px`), isi status `Pass/Fail`, dan simpan tangkapan layar ke subfolder `screenshots/`.
3. **Lakukan UAT Bersama Mbak Nella & Perwakilan Tutor (`05_PANDUAN_DAN_BERITA_ACARA_UAT.md`)**
   - Bangunkan server backend & layanan AI 5 menit sebelum sesi dimulai, jalankan skenario tugas, catat umpan balik & dokumentasi foto/chat persetujuan.
4. **Ekspor ke PDF / Google Docs (jika diperlukan untuk submission)**
   - Semua file berformat Markdown standar dengan tabel GFM sehingga mudah dibuka di VS Code, Google Docs, Notion, atau diekspor menjadi PDF.
