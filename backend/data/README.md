# Format CSV Data Science

Letakkan keenam file berikut di folder `backend/data/` agar seed menggunakan CSV:

- `tutor.csv`: `tutor_id,nama,wilayah,no_hp,status`
- `siswa.csv`: `siswa_id,nama,alamat,jenis_les,lokasi_les,tutor_id,tarif,status`
- `tarif.csv`: `tarif_id,jenis_les,lokasi_les,area,harga_min,harga_max,durasi_menit`
- `jadwal.csv`: `jadwal_id,siswa_id,tutor_id,hari,jam_mulai,tipe_sesi,aktif`
- `sesi.csv`: `sesi_id,jadwal_id,siswa_id,tutor_id,tanggal,status,tarif_dipakai,catatan`
- `pembayaran.csv`: `bayar_id,siswa_id,periode,nominal,tanggal_bayar,metode,dicatat_oleh,catatan`

Urutan import ditangani oleh `prisma/seed.js` untuk menjaga foreign key. Jika satu atau lebih file tidak tersedia, seed memakai seluruh dataset sintetis bawaan (bukan mencampur CSV parsial dengan data sintetis).

Nilai tanggal menggunakan `YYYY-MM-DD`; nilai boolean `aktif` menerima `true/false`, `1/0`, atau `ya/tidak`. Nilai `lokasi_les` yang digunakan proyek adalah `Tempat` atau `Rumah`, sedangkan `area` adalah `Tegalglagah` atau `Luar`.

**Peringatan:** menjalankan seed akan menghapus isi tabel aplikasi terlebih dahulu, lalu mengisinya kembali.
