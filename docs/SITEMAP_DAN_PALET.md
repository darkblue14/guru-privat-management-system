# Panduan UI/UX — Sitemap, Palet Warna & Design System
Guru Privat · versi 2.0 (gaya referensi "Donezo": hijau hutan, kartu putih membulat, lembut & bersih)

## 1. Prinsip Desain
1. **Mobile-first** — dirancang untuk layar 360–430 px dulu; desktop hanya memperluas grid.
2. **Smooth & clean** — latar abu-hijau lembut, kartu putih berlengkung besar, ruang napas lega, satu warna utama.
3. **Ringan** — tanpa blur/backdrop-filter, hanya 1 gradient (kartu hero), animasi grafik dimatikan, halaman dimuat per kebutuhan, skeleton saat memuat.
4. **Aksi utama paling awal** — aksi yang sering dipakai selalu di atas halaman.
5. **Terbaca di luar ruangan** — kontras teks ≥ 4.5:1, input putih solid dengan border jelas.

## 2. Sitemap
Navigasi: **sidebar tetap** di desktop (≥ lg) untuk memanfaatkan ruang horizontal, dan **hamburger drawer** di mobile/tablet (< lg) tanpa bottom dock.

```
Login (/login)
└── Daftar Tutor dengan kode undangan (/register/tutor)

ADMIN
├── Ringkasan
│   ├── Dashboard (/)                    ← hanya bulan ini tanpa filter; layout horizontal di desktop, stacking di mobile
│   │    1. Aksi Cepat (Catat Absensi · Pembayaran Baru · Estimasi Tarif)
│   │    2. 4 KPI (Pemasukan · Sesi terlaksana · Kehadiran · Murid aktif)
│   │    3. Pemasukan per Minggu (W1–W5 + puncak + Refresh) │ Perlu Dicek (Warning)
│   │    4. Tutor Teratas │ Jenis Les (donut) │ Tempat Belajar (donut)
│   │    5. Ringkasan Bisnis AI │ Kepadatan Les per Hari
│   └── Laporan (/laporan)               ← semua filter (Periode, Tutor, Jenis Les, Lokasi, Status)
│        1. Filter Bar + Terapkan/Reset
│        2. 3 KPI (Total pemasukan · Total sesi · Kehadiran)
│        3. Grafik Pemasukan per bulan (3/6/12 bulan atau bulan tertentu)
│        4. Detail sesi + Export CSV + paginasi bernomor
├── Operasional
│   ├── Absensi (/absensi)               ← hadir + tarif sesi + tombol Estimasi AI inline + Tambah Sesi
│   ├── Pembayaran (/pembayaran)         ← pilih siswa → pilih sesi (sheet) → total otomatis
│   ├── Riwayat (/riwayat)               ← tab Sesi (status Lunas/Belum) & Pembayaran, Export CSV
│   └── Estimasi Tarif (/estimasi-tarif) ← kalkulator cepat 4 parameter ML AE
└── Data Master
    ├── Tutor (/master/tutor)
    ├── Siswa (/master/siswa)
    ├── Tarif (/master/tarif)
    └── Jadwal (/master/jadwal)

TUTOR (3 tab pil sederhana)
├── Jadwal (/tutor/jadwal)
├── Absensi (/tutor/absensi)             ← hadir + atur tarif sesi + Estimasi AI inline + Tambah Sesi
└── Pembayaran (/tutor/pembayaran)       ← pilih siswa binaan → pilih sesi (sheet) → total otomatis
```

## 3. Palet Warna
| Peran | Token | Hex |
|---|---|---|
| Primary | `brand-700` | `#18633F` |
| Primary aksi/hover | `brand-800` | `#145032` |
| Hijau hutan gelap (hero, nilai tertinggi) | `brand-900` | `#0F3D27` |
| Primary terang (grafik, aktif) | `brand-600` / `brand-500` | `#1F7A4D` / `#2A9460` |
| Aksen lembut | `brand-300` / `brand-100` | `#7FCB9F` / `#D8F1E1` |
| Tint menu aktif | `brand-50` | `#EFFAF3` |
| Latar halaman | `canvas` | `#EEF1EF` |
| Kartu | putih | `#FFFFFF` |
| Teks utama | — | `#10231A` (slate-900) |
| Teks sekunder | — | slate-600 `#475569` |
| Border input | — | `#A9B8AF`, fokus `#1F7A4D` + ring |
| Peringatan / Izin | amber 100/700/800 | `#FEF3C7` / `#B45309` / `#92400E` |
| Bahaya | rose 50/700 | `#FFF1F2` / `#BE123C` |
| Arsir (data rendah) | `.hatch` | garis diagonal `#B6C4BB` |

Gradient hero: `150deg  #1F7A4D → #14532D → #0F3D27`.

## 4. Komponen & Bentuk
| Elemen | Aturan |
|---|---|
| Kartu | putih, `rounded-3xl`, padding 16 (mobile) / 20 (≥ md), tanpa bayangan berat |
| Tombol | pil (`rounded-full`), tinggi ≥ 44 px; primary = hijau solid, secondary = outline hijau |
| Input | `rounded-2xl`, putih, border jelas, font 16 px di HP (cegah zoom iOS) |
| Header | pil putih melayang, tombol hamburger bulat di kiri, avatar di kanan |
| Menu aktif | solid hijau (`brand-700`, teks putih); hover solid hijau muda (`brand-100`), tanpa garis kiri |
| Switch pilihan | pil hijau (`Segmented`) untuk Periode/Metode (`Transfer`/`Cash`) & Tempat Belajar (`Di Tempat Les` / `Di Tempat Pelajar`) |
| Dropdown | kustom (`Select`): daftar kartu putih berbayangan lembut, hover/klik berwarna, ikon panah tidak mepet kanan |
| Pemilih sesi / modal | `Sheet`: bottom sheet (naik dari bawah) di HP, dialog overlay di tengah pada desktop (≥ md) |
| KPI | kartu pertama hero hijau gradient; lainnya putih; tombol panah bulat ke halaman terkait |
| Grafik | pil (bar membulat penuh), donut dengan sudut membulat, gauge setengah lingkaran, arsir untuk data kosong |
| Loading | skeleton (`animate-pulse`) mengikuti bentuk kartu |
| Tipografi | Plus Jakarta Sans 400–800; judul halaman 24/30 px extrabold |

## 5. Aturan Responsif
| Breakpoint | Layout |
|---|---|
| < 640 px | 1 kolom; KPI 2×2; Aksi Cepat = baris pil yang bisa digeser; tabel master → kartu; tombol simpan selebar layar |
| 640–1023 px | Aksi Cepat 3 kolom; form 2 kolom |
| ≥ 1280 px | KPI 4 kolom; grafik 2–3 kolom; tabel penuh |
Tidak boleh ada scroll horizontal di halaman; target sentuh ≥ 44 px.
