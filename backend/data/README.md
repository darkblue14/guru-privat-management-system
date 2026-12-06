# Sumber CSV untuk Seeding

Secara default, `prisma/seed.js` membaca data bersih Tim Data Science dari `data-science/data/cleaned/`:

- `tutor_clean.csv`
- `siswa_clean.csv`
- `tarif_clean.csv`
- `jadwal_clean.csv`
- `sesi_clean.csv`
- `pembayaran_clean.csv`

Kolom hasil olahan seperti `area`, `desa`, `slot_waktu`, `metode_kategori`, dan `channel_bayar` ikut disimpan. Nama `nama_tutor` dipetakan ke `nama`, `metode_kategori` dipakai sebagai kategori metode, dan `metode` mentah disimpan sebagai `channel_bayar`. Alamat siswa yang kosong disimpan sebagai `NULL`.

Folder `backend/data/` tetap didukung untuk CSV bernama `tutor.csv`, `siswa.csv`, `tarif.csv`, `jadwal.csv`, `sesi.csv`, dan `pembayaran.csv` sebagai fallback. Jika satu atau lebih file dari satu sumber tidak tersedia, seed memakai seluruh dataset sintetis bawaan (tidak mencampur CSV parsial). Import tetap mengikuti urutan relasi foreign key.

Nilai tanggal menggunakan `YYYY-MM-DD`; nilai boolean `aktif` menerima `true/false`, `1/0`, atau `ya/tidak`. Nilai `lokasi_les` adalah `Tempat` atau `Rumah`, sedangkan `area` adalah `Tegalglagah` atau `Luar`.

**Peringatan:** menjalankan seed akan menghapus isi tabel aplikasi terlebih dahulu, lalu mengisinya kembali.
