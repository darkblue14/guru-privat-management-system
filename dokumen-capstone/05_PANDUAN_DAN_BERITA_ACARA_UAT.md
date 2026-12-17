# Panduan & Berita Acara User Acceptance Testing (UAT)
**Sistem Manajemen & Monitoring Keuangan Guru Privat (`A26-CS295`)**

Dokumen ini digunakan untuk melaksanakan dan mendokumentasikan pengujian langsung oleh pengguna akhir (**Mbak Nella selaku Founder/Admin** dan perwakilan **Tutor**) menggunakan perangkat HP / laptop mereka.

---

## 1. Persiapan Pra-UAT (Wajib Dilakukan Tim 5 Menit Sebelum Sesi)
1. **Gunakan Lingkungan Demo** (atau pastikan seluruh transaksi uji coba dicatat rapi agar mudah dibersihkan bila memakai data uji).
2. **Bangunkan Layanan Free-Tier:** Buka URL `/api/v1/health` pada Backend Render dan `/health` pada Hugging Face Spaces / FastAPI AI minimal 5 menit sebelum demo agar tidak terkena *cold-start* saat Mbak Nella/Tutor menekan tombol.
3. **Siapkan Perangkat Uji:** Buka tautan aplikasi langsung di browser HP milik Mbak Nella dan Tutor (ukuran layar HP ~`360–430 px`) serta 1 laptop untuk tampilan Desktop Admin.

---

## 2. Skenario Uji Coba Pengguna (Checklist Lapangan)

### A. Skenario untuk Admin / Founder (Mbak Nella)
| No | Tugas yang Dicoba di HP / Laptop | Kriteria Diterima | Status | Catatan Pengguna |
|---|---|---|---|---|
| **UAT-A1** | **Login & Navigasi:** Masuk dengan akun Admin, buka menu hamburger di HP / sidebar di laptop, lalu cek halaman **Pengaturan Profil**. | Tampilan mudah dibaca, menu tidak membingungkan, bisa mengganti nama/email/sandi sendiri. | `[ ] Ya` `[ ] Revisi` | |
| **UAT-A2** | **Pantau Dashboard:** Buka Dashboard, klik **Buat Ringkasan AI Sekarang**, lihat 4 kartu KPI, grafik mingguan, dan kotak **Perlu Dicek**. | Ringkasan AI mudah dipahami dalam bahasa sehari-hari; angka keuangan & peringatan anomali jelas terlihat. | `[ ] Ya` `[ ] Revisi` | |
| **UAT-A3** | **Cek Menu Laporan:** Buka menu **Laporan**, filter berdasarkan Tutor tertentu & Jenis Les, lalu coba **Export CSV**. | Data tersaring sesuai pilihan dan file Excel/CSV terbuka rapi. | `[ ] Ya` `[ ] Revisi` | |
| **UAT-A4** | **Catat Pembayaran Baru:** Pilih salah satu siswa → klik **Pilih Sesi** → filter tanggal/tipe → klik **Gunakan** → pilih metode `Transfer`/`Cash` → **Simpan**. | Jauh lebih ringkas daripada menghitung sesi manual di WhatsApp; nominal otomatis sesuai sesi yang dipilih. | `[ ] Ya` `[ ] Revisi` | |
| **UAT-A5** | **Hitung Estimasi Tarif Calon Murid:** Buka **Estimasi Tarif**, coba simulasi `Calistung - Di Tempat Les` dan `Mapel - Di Tempat Pelajar`. | Istilah (*Di Tempat Les*, *Di Tempat Pelajar*, lama perjalanan sekali jalan) langsung dipahami tanpa bingung. | `[ ] Ya` `[ ] Revisi` | |

### B. Skenario untuk Tutor
| No | Tugas yang Dicoba di HP Tutor | Kriteria Diterima | Status | Catatan Pengguna |
|---|---|---|---|---|
| **UAT-T1** | **Login & Cek Jadwal:** Masuk dengan akun Tutor, lihat daftar jadwal mengajar aktif di tab **Jadwal**. | Hanya menampilkan jadwal milik tutor tersebut; hari, jam, dan siswa terbaca jelas. | `[ ] Ya` `[ ] Revisi` | |
| **UAT-T2** | **Absensi + Estimasi Tarif Sesi:** Buka tab **Absensi**, tandai `Hadir`, buka pengaturan sesi, coba klik **Estimasi** untuk hitung tarif lalu **Pakai Tarif**, dan klik **Simpan Absensi**. | Alur absen sekaligus penentuan tarif sesi terasa cepat dan nyaman di layar HP. | `[ ] Ya` `[ ] Revisi` | |
| **UAT-T3** | **Tambah Sesi di Luar Jadwal:** Klik **+ Tambah Sesi**, pilih siswa binaan, simpan sesi tambahan. | Sesi tambahan tercatat tanpa perlu menunggu Admin. | `[ ] Ya` `[ ] Revisi` | |
| **UAT-T4** | **Catat Pembayaran Siswa Binaan:** Buka tab **Pembayaran**, pilih siswa → pilih sesi di *bottom sheet* → simpan pembayaran → konfirmasi hasilnya muncul di **Dashboard Admin**. | Pembayaran yang dicatat tutor langsung masuk laporan Admin dan sesi tidak bisa dibayar dua kali. | `[ ] Ya` `[ ] Revisi` | |

---

## 3. Poin Konfirmasi Aturan Bisnis (Khusus dari Tim AE & DS)
Tanyakan langsung kepada Mbak Nella saat sesi UAT dan catat jawabannya:

1. **Tarif Tutor Cabang Jarak Dekat:**  
   *"Bu, untuk tutor yang tinggal di desa luar Tegalglagah (misalnya di Slatri atau Jagalempeni), jika mengajar privat ke rumah siswa yang jaraknya kurang dari 10 menit naik motor dari rumah tutor tersebut, apakah tarifnya memakai tarif dekat (Rp 15.000/20.000) atau tetap tarif area luar (Rp 20.000–50.000)?"*  
   **Jawaban Mbak Nella:** ____________________________________________________________
2. **Tarif Mapel 90 Menit Desa Terjauh:**  
   *"Bu, untuk Mapel privat ke rumah durasi 90 menit ke desa terjauh (sekitar 20–30 menit naik motor), biasanya Ibu mematok Rp 45.000 atau langsung Rp 50.000?"*  
   **Jawaban Mbak Nella:** ____________________________________________________________

---

## 4. Kuesioner Singkat Kemudahan Pakai (Skala 1–5)
*(1 = Sangat Sulit / Tidak Setuju, 5 = Sangat Mudah / Sangat Setuju)*

| Pernyataan Evaluasi | Admin (Mbak Nella) | Tutor |
|---|---|---|
| 1. Aplikasi mudah dibuka dan nyaman dipakai di layar HP (tidak macet/ngelag). | `[1] [2] [3] [4] [5]` | `[1] [2] [3] [4] [5]` |
| 2. Alur catat absensi + estimasi tarif + pembayaran lebih cepat dibanding mencatat lewat grup WA. | `[1] [2] [3] [4] [5]` | `[1] [2] [3] [4] [5]` |
| 3. Bahasa, label tombol, dan angka keuangan di layar mudah dipahami. | `[1] [2] [3] [4] [5]` | `[1] [2] [3] [4] [5]` |
| 4. Secara keseluruhan, aplikasi siap membantu operasional harian Guru Privat. | `[1] [2] [3] [4] [5]` | `[1] [2] [3] [4] [5]` |

---

## 5. Berita Acara Persetujuan (UAT Sign-Off)

* **Tanggal Pelaksanaan UAT:** ____ Desember 2026
* **Lokasi / Media:** ______________________________ *(Brebes / Pertemuan Daring)*
* **Perwakilan Tim Capstone (`A26-CS295`):** ________________________________________
* **Ringkasan Masukan / Permintaan Revisi Minor (bila ada):**
  1. __________________________________________________________________
  2. __________________________________________________________________
* **Keputusan Penerimaan:** `[ ] Diterima (Siap Digunakan)` / `[ ] Diterima dengan Revisi Minor`

| Perwakilan UMKM (Admin / Founder) | Perwakilan Tutor | Perwakilan Tim Capstone |
| :---: | :---: | :---: |
| <br><br>__( Mbak Nella )__ | <br><br>__( ........................ )__ | <br><br>__( Muhammad Fajri )__ |

*(Lampirkan 2–3 foto/screenshot saat pengujian di HP atau tangkapan layar chat konfirmasi sebagai bukti dokumentasi Capstone.)*
