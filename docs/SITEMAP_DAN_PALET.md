# Sitemap & Palet Warna — Guru Privat

## 1. Sitemap

Navigasi: **hamburger** di semua ukuran layar (tidak ada dock/sidebar). Menu dikelompokkan agar tidak terlalu banyak (9 item admin, 2 item tutor).

```
Login (/login)
└── Daftar Tutor dengan kode undangan (/register/tutor)

ADMIN (hamburger)
├── Ringkasan
│   └── Dashboard (/)            ← Aksi Cepat · KPI · Ringkasan AI · Grafik (+Refresh) · Perlu Dicek
├── Operasional
│   ├── Absensi (/absensi)
│   ├── Pembayaran (/pembayaran)
│   ├── Riwayat (/riwayat)       ← tab Sesi & Pembayaran, Export CSV
│   └── Estimasi Tarif (/estimasi-tarif)
└── Data Master
    ├── Tutor (/master/tutor)
    ├── Siswa (/master/siswa)
    ├── Tarif (/master/tarif)
    └── Jadwal (/master/jadwal)

TUTOR (tab sederhana)
├── Jadwal (/tutor/jadwal)
└── Absensi (/tutor/absensi)
```

Urutan Dashboard (atas → bawah): Aksi Cepat → KPI → Ringkasan AI → Grafik Data (tombol **Refresh** ⟳ di header grafik) → Komposisi → Breakdown → Perlu Dicek.

## 2. Palet Warna

| Peran | Nama | Hex | Pemakaian |
|---|---|---|---|
| Primary | Blue 800 | `#1E40AF` | Tombol utama, menu aktif, tren pemasukan |
| Primary hover | Blue 900 | `#1E3A8A` | Hover tombol |
| Sukses / Hadir | Emerald 600/700 | `#059669` / `#047857` | Aksi pembayaran, status Hadir |
| Peringatan / Izin | Amber 600 | `#D97706` | Perlu Dicek, status Izin |
| Bahaya | Rose 600 | `#E11D48` | Hapus, error, Libur |
| Aksen data | Violet 600 | `#7C3AED` | Grafik pendukung |
| Latar halaman | Slate 100 | `#F1F5F9` | Background (flat, tanpa gradient) |
| Kartu | White | `#FFFFFF` | Kartu + border Slate 200 `#E2E8F0` |
| Teks utama | Slate 900 | `#0F172A` | Judul, nilai |
| Teks sekunder | Slate 600 | `#475569` | Deskripsi (kontras ≥ 7:1) |
| Input | Border Slate 400 | `#94A3B8` | Border input di atas latar putih solid; fokus Blue 800 + ring |

Aturan: maksimal 1 warna utama + 3 warna status; tanpa gradient, blur, atau bayangan besar (hemat GPU di HP).
