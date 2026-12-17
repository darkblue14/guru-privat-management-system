# Blueprint UI/UX — Sitemap, Palet Warna & Design System
**Guru Privat (`A26-CS295`)** · versi 2.1 (Hijau Hutan, Bersih, Mobile-First & Konsisten)

---

## 1. Prinsip Desain
1. **Mobile-first** — Dirancang untuk layar `360–430 px` terlebih dahulu; desktop memperluas ruang horizontal menjadi grid multi-kolom.
2. **Smooth & clean** — Latar abu-hijau lembut (`#EEF1EF`), kartu putih bersih, ruang napas lega, dan satu warna utama.
3. **Ringan di HP** — Tanpa `backdrop-blur`, hanya 1 gradien pada kartu hero, animasi grafik dimatikan, *code-splitting* per halaman, serta *skeleton loading* di semua area data.
4. **Alur terpendek** — Aksi operasional paling sering diletakkan paling awal; estimasi tarif bisa dipanggil langsung dari dalam absensi; pembayaran tinggal pilih sesi yang belum dibayar.
5. **Kontras tinggi** — Teks sekunder gelap (`slate-600`), kolom input berlatar putih solid dengan border jelas agar terbaca di luar ruangan.

---

## 2. Sitemap Aplikasi

* **Navigasi Admin:** **Sidebar tetap** di desktop (`>= lg`) tanpa header bar atas; **Hamburger drawer** + header ringkas di mobile/tablet (`< lg`) tanpa *bottom dock*.
* **Navigasi Tutor:** **Header ringkas** dengan 3 tab utama (*Jadwal*, *Absensi*, *Pembayaran*) + tombol *Pengaturan Profil* di kanan atas.

```text
Login (/login)
└── Daftar Tutor dengan Kode Undangan (/register/tutor)

ADMIN
├── Ringkasan
│   ├── Dashboard (/)                      ← hanya bulan berjalan, tanpa filter; desktop multi-kolom, mobile stacking
│   │    1. Aksi Cepat (Catat Absensi · Pembayaran Baru · Estimasi Tarif)
│   │    2. Ringkasan Bisnis AI (1-klik + modal riwayat)
│   │    3. 4 Kartu KPI (Pemasukan · Sesi terlaksana · Kehadiran · Murid aktif)
│   │    4. Pemasukan per Minggu (W1–W5 + puncak + Refresh) │ Perlu Dicek (Warning)
│   │    5. Tutor Teratas │ Jenis Les (donut) │ Tempat Belajar (donut)
│   │    6. Kepadatan Les per Hari
│   └── Laporan (/laporan)                 ← pusat analisis & semua filter
│        1. Filter Bar (Periode 3m/6m/12m/Bulan · Tutor · Jenis Les · Lokasi · Status)
│        2. 3 Kartu KPI (Total pemasukan · Total sesi · Kehadiran %)
│        3. Grafik Pemasukan per Bulan (klik batang untuk filter bulan tsb)
│        4. Tabel/Kartu Detail Sesi + Export CSV + Paginasi Bernomor
├── Operasional
│   ├── Absensi (/absensi)                 ← hadir + atur tarif/tipe/lokasi sesi + Estimasi AI inline + Tambah Sesi
│   ├── Pembayaran (/pembayaran)           ← pilih siswa → pilih sesi belum dibayar (Sheet) → total otomatis
│   ├── Riwayat (/riwayat)                 ← tab Sesi (Lunas/Belum) & Pembayaran + Export CSV
│   └── Estimasi Tarif (/estimasi-tarif)   ← alat hitung cepat 4 parameter ML AE
├── Data Master
│   ├── Tutor (/master/tutor)
│   ├── Siswa (/master/siswa)
│   ├── Tarif (/master/tarif)
│   └── Jadwal (/master/jadwal)
└── Akun
    └── Pengaturan Profil (/profil)        ← ubah nama, email login, & password

TUTOR
├── Jadwal (/tutor/jadwal)                 ← daftar jadwal mengajar aktif milik sendiri
├── Absensi (/tutor/absensi)               ← absen + atur tarif sesi + Estimasi AI inline + Tambah Sesi
├── Pembayaran (/tutor/pembayaran)         ← pilih siswa binaan → pilih sesi (Sheet) → total otomatis
└── Pengaturan Profil (/tutor/profil)      ← ubah nama, email login, & password
```

---

## 3. Palet Warna

| Peran | Token Tailwind | Kode Hex | Penggunaan |
|---|---|---|---|
| **Primary (Utama)** | `brand-700` | `#18633F` | Tombol utama, menu sidebar aktif, tab aktif |
| **Primary Hover / Gelap** | `brand-800` | `#145032` | Hover tombol utama, batang aktif Laporan, teks penekanan |
| **Hero / Nilai Puncak** | `brand-900` | `#0F3D27` | Kartu KPI hero (dipakai dengan gradien), nilai tertinggi grafik |
| **Primary Terang** | `brand-600` / `brand-500` | `#1F7A4D` / `#2A9460` | Grafik batang, donut utama, fokus border input |
| **Aksen & Latar Switch** | `brand-300` / `brand-100` | `#7FCB9F` / `#D8F1E1` | Track switch `Segmented`, hover menu, badge Lunas |
| **Tint Lembut** | `brand-50` | `#EFFAF3` | Kartu info, opsi aktif dropdown, hover tabel/kartu |
| **Latar Halaman** | `canvas` | `#EEF1EF` | Background utama seluruh halaman (solid, tanpa gradien) |
| **Permukaan Kartu** | `white` | `#FFFFFF` | Panel, kartu KPI, sidebar, modal, input |
| **Teks Utama** | `slate-900` | `#0F172A` / `#10231A` | Judul halaman, nilai angka, label utama |
| **Teks Sekunder** | `slate-600` | `#475569` | Subjudul, metadata, keterangan |
| **Border Input** | — | `#A9B8AF` | Garis tepi input & select (fokus `#1F7A4D` + ring hijau) |
| **Peringatan / Izin** | `amber-100` / `700` / `800` | `#FEF3C7` / `#B45309` / `#92400E` | Kotak *Perlu Dicek*, status Izin, badge Belum Bayar |
| **Bahaya / Error** | `rose-50` / `700` | `#FFF1F2` / `#BE123C` | Notifikasi error, tombol Keluar, nonaktifkan/hapus |
| **Arsir Data Kosong/Rendah** | `.hatch` | `#B6C4BB` | Garis diagonal pada hari/minggu tanpa transaksi |

* **Gradien Hero (satu-satunya gradien):** `linear-gradient(150deg, #1F7A4D 0%, #14532D 55%, #0F3D27 100%)`.

---

## 4. Skala Sudut & Standar Komponen

| Kategori Elemen | Radius | Aturan Detail |
|---|---|---|
| **Kontainer Besar** (Kartu, Panel, Sidebar, Drawer, Modal/Sheet, Header Mobile) | `rounded-2xl` (16px) | Padding `16px` (mobile) / `20px` (`>= md`), border putih tipis + shadow sangat halus. |
| **Kontrol Interaktif** (Tombol, Input, Select, Navigasi, Notice, Kartu Item) | `rounded-xl` (12px) | Tinggi sentuh minimal `44px` (`min-h-11`); font input `16px` di layar `< 640px`. |
| **Item Daftar Dropdown** | `rounded-lg` (8px) | Hover `#EFFAF3`, aktif `#D8F1E1` + ikon centang. |
| **Elemen Kecil & Switch** (Badge status, Avatar, Progress bar, `Segmented`) | `rounded-full` | Dipakai untuk switch *Tempat Belajar* (`Di Tempat Les` / `Di Tempat Pelajar`) dan *Metode Pembayaran* (`Transfer` / `Cash`). |
| **Overlay Pemilih Sesi (`Sheet`)** | `rounded-t-2xl` / `rounded-2xl` | Di HP muncul sebagai *bottom sheet* (naik dari bawah); di desktop muncul sebagai dialog di tengah layar. |
| **Tipografi** | — | *Plus Jakarta Sans* (400–800) dengan `tabular-nums` pada seluruh angka nominal Rupiah. |

---

## 5. Aturan Responsif per Breakpoint

| Ukuran Layar | Perilaku Tata Letak |
|---|---|
| **Mobile (`< 640px`)** | Navigasi hamburger drawer; Aksi Cepat baris geser horizontal; KPI 2×2 dengan font adaptif (`clamp`); seluruh panel grafik/form menumpuk 1 kolom; tabel Master/Riwayat/Laporan berubah menjadi daftar kartu; tombol aksi utama selebar layar (`w-full`). |
| **Tablet (`640px–1023px`)** | Aksi Cepat 3 kolom sejajar; filter & form 2 kolom; tetap memakai hamburger drawer agar ruang konten luas. |
| **Desktop (`>= 1024px`)** | Sidebar kiri tetap selebar `236px` (header bar atas disembunyikan); Dashboard membagi ruang secara horizontal (2 kolom untuk Grafik + Warning, 3 kolom untuk Tutor + Donut Jenis + Donut Lokasi); Pengaturan Profil & Estimasi Tarif 2 kolom; tabel tampil penuh. |
