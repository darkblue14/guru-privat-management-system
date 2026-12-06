**PRD, FRS & PANDUAN INTEGRASI**   
**FULL-STACK (FS) DENGAN AI ENGINEER (AE)**

Spesifikasi Produk, Kebutuhan Fungsional (FRS), Penyelarasan Kode Fase 5, UX Ramah Pengguna & Kontrak API  
Tim A26-CS295 \| UMKM Guru Privat Brebes \| Asah 2026 Capstone

| Atribut Dokumen | Keterangan |
| :---- | :---- |
| Target Pembaca | Muhammad Fajri (FS223B6Y1137), Frontend & Backend Developer |
| Penyusun | Tim AI Engineer (Boy Ishwara Aditama & Adelio Rais Fikri) |
| Acuan Stack FS | React 18, Vite, Tailwind/shadcn, Express, Joi, Axios, Prisma (PostgreSQL) \- sesuai repo root (backend/ & frontend/) |
| Arsitektur Layanan AI | Model Estimasi Tarif 4 Parameter Universal (Scikit-Learn RandomForest) & Gemini 2.5 Flash via FastAPI |
| Cakupan Dokumen | PRD Integrasi AI, FRS (FS-FR1 s.d. FS-FR7 & FS-NFR), Peta Penyesuaian Kode Fase 5, UX Pengguna Desa, Kontrak API, Kode FE/BE & UAT. |

| RINGKASAN UTAMA INTEGRASI FULL-STACK & AI ENGINEERArsitektur proxy Express (/api/v1/ai/\*), skema Prisma (6 tabel DS \+ ai\_summary\_history), cache data\_fingerprint, dan AI\_MOCK\_MODE yang sudah dibangun tim FS tetap dipertahankan tanpa perlu migrasi ulang database.Lima penyesuaian ringkas yang diperlukan saat beralih dari mode simulasi Fase 5 ke integrasi live dengan AE:1\. POST /predict-fee memakai tepat 4 parameter (jenis\_les, lokasi\_les, durasi\_menit, jarak\_km) tanpa dropdown wilayah/area\_kategori.2\. Opsi Waktu Tempuh disederhanakan menjadi 4 pilihan jelas berbasis geografi nyata Brebes (2.0 / 5.5 / 11.0 / 16.0 km, perjalanan sekali jalan naik motor dari rumah tutor yang mengajar) dengan label bahasa sehari-hari untuk pengguna desa.3\. POST /ai-summary tetap kompatibel dengan 5 field lama, sekaligus mendukung 4 field opsional tambahan (estimasi\_pemasukan, pemasukan\_bulan\_lalu, periode, filter\_tutor) yang datanya sudah tersedia di dashboard.service.js.4\. Sertakan header 'X-API-Key' (dari backend/.env \-\> AI\_API\_SECRET) pada instance Axios (http) di backend/src/services/ai.service.js menuju FastAPI AE.5\. Naikkan timeout Axios di backend/src/services/ai.service.js dari 12000 ms menjadi 30000 ms (30 detik) untuk toleransi waktu bangun server Hugging Face Spaces. |
| :---- |

**1\. Product Requirements Document (PRD): Integrasi Fitur AI di Aplikasi FS**

**1.1 Latar Belakang & Masalah Pengguna**

Dalam operasional harian UMKM Guru Privat Brebes (8 tutor di 3 kecamatan, sekitar 110-120 siswa aktif), ada dua kebutuhan operasional yang dibantu oleh layanan AI pada aplikasi web:

* **Penentuan Tarif Calon Murid Masih Manual di WhatsApp:** Saat orang tua siswa menanyakan biaya les lewat WhatsApp, Mbak Nella (Founder) atau 8 tutor sering perlu memperkirakan tarif berdasarkan jenis les (Calistung/Mapel), datang ke tempat vs privat ke rumah, lama belajar, serta lama perjalanan naik motor. Karena 5 dari 8 tutor tinggal di luar Desa Tegalglagah, patokan jarak dari Tegalglagah tidak relevan untuk seluruh tutor.  
* **Rekap Keuangan Bulanan Perlu Dibaca Cepat di Layar HP:** Pengelola memantau pemasukan dan absensi di sela jadwal mengajar lewat HP. Membaca tabel angka mentah memakan waktu, sehingga ringkasan singkat 2-3 kalimat bahasa sehari-hari (termasuk naik/turun dibanding bulan sebelumnya dan catatan pembayaran yang perlu dicek) sangat membantu pengambilan keputusan cepat.

**1.2 Persona Pengguna & Skenario Pemakaian**

| Persona | Konteks Pemakaian | Kebutuhan Utama di Aplikasi FS |
| :---- | :---- | :---- |
| Mbak Nella (Founder / Admin Utama) | Membuka Dashboard & Estimasi Tarif lewat HP (390px) atau laptop di sela mengajar. | Melihat ringkasan kondisi keuangan bulanan dengan 1 klik tanpa mengetik pertanyaan, serta mengecek standar tarif saat ada orang tua bertanya di WA. |
| 8 Tutor Cabang (Tegalglagah & Luar Desa) | Berdomisili di 6 desa berbeda (Tegalglagah, Slatri, Petunjungan, Sitanggal, Jagalempeni, Karangsari); mayoritas terbiasa memakai HP untuk WA. | Mengecek estimasi tarif privat rumah berdasarkan lama perjalanan sekali jalan naik motor dari rumah tutor masing-masing ke rumah siswa, dengan bahasa yang langsung dipahami tanpa istilah teknis. |

**1.3 Ruang Lingkup Produk (In-Scope & Out-of-Scope MVP)**

* **In-Scope MVP:** (1) Menu mandiri 'Estimasi Tarif' bersifat stateless (alat hitung cepat tanpa mengubah tabel master/tagihan siswa); (2) Kartu 'Ringkasan AI' 1-klik di bagian atas Dashboard dengan cache berbasis data\_fingerprint \+ log riwayat di PostgreSQL (ai\_summary\_history); (3) Akses langsung tanpa paksaan login pengguna pada MVP.  
* **Di Luar Cakupan MVP:** Chatbot tanya-jawab bebas di Dashboard, input alamat teks bebas atau koordinat GPS pada kalkulator tarif, sistem login/JWT khusus untuk fitur AI, serta pemanggilan langsung API AE/Gemini dari browser Frontend.

**1.4 Target Keberhasilan Integrasi (Success Metrics)**

| Indikator | Target MVP | Cara Mengukur |
| :---- | :---- | :---- |
| Kecepatan Cek Tarif di HP | \< 10 detik, \<= 4 ketukan | Dari buka menu Tarif sampai muncul tarif \+ paket 8x/12x saat server AE aktif. |
| Pencegahan Salah Input | 0% request invalid dari UI | UI mustahil mengirim Calistung+60/90 mnt atau Tempat+jarak\>0 ke Express/AE. |
| Kejelasan Istilah Pengguna Desa | 0 istilah rancu/teknis di UI | Seluruh label menjelaskan siapa datang ke mana, titik ukur sekali jalan, dan status simulasi. |
| Ketahanan Kegagalan AI (Resilience) | 0% Dashboard crash | Jika HF/Gemini mati/timeout, /api/v1/ai/summary tetap membalas HTTP 200 (Ringkasan Data Sistem). |

**2\. Functional Requirements Specification (FRS): Integrasi FS \<-\> AE**

Tabel berikut mendefinisikan perilaku wajib sistem pada sisi Frontend React dan Backend Express saat berintegrasi dengan layanan AE:

| ID | Kebutuhan Fungsional / Non-Fungsional | Spesifikasi Perilaku Sistem di Sisi FS |
| :---- | :---- | :---- |
| FS-FR1 | Proxy Backend Estimasi Tarif (POST /api/v1/ai/predict-fee) | Express menerima 4 field dari Frontend \-\> memvalidasi lewat Joi (predictFeeSchema) \-\> mengirim POST ke {AE\_API\_BASE\_URL}/predict-fee dengan header X-API-Key \-\> meneruskan recommended\_fee, range\_min, range\_max, paket\_8x, paket\_12x, explanation ke Frontend. |
| FS-FR2 | Proxy Backend Ringkasan AI \+ Cache (POST /api/v1/ai/summary) | Express mengambil agregat KPI periode & filter tutor aktif dari PostgreSQL (termasuk estimasi\_pemasukan & pemasukan\_bulan\_lalu) \+ membuat data\_fingerprint \-\> jika fingerprint sama dengan entri terakhir di ai\_summary\_history, kembalikan hasil cached tanpa memanggil AE \-\> jika berubah, panggil {AE\_API\_BASE\_URL}/ai-summary \-\> simpan hasil ke ai\_summary\_history. |
| FS-FR3 | Riwayat Ringkasan AI (GET /api/v1/ai/summary/history) | Mengambil daftar riwayat ringkasan dari tabel PostgreSQL ai\_summary\_history urut terbaru untuk ditampilkan di Modal Riwayat AI pada Dashboard. |
| FS-FR4 | Form Dinamis Anti Salah Input (EstimasiTarifPage.jsx) | Saat pilih 'Tempat': sembunyikan Durasi & Waktu Tempuh, tampilkan box info tarif tetap Rp 15.000 sesuai durasi standar jenis les, dan kirim otomatis 30/60 mnt \+ jarak\_km=0. Saat pilih 'Rumah': wajibkan pilih Durasi sesuai jenis\_les (Calistung: 30/45; Mapel: 45/60/90 dengan auto-reset) dan 1 dari 4 opsi Waktu Tempuh (2.0 / 5.5 / 11.0 / 16.0 km). Saat range\_min \=== range\_max: sembunyikan baris Kisaran. |
| FS-FR5 | Validasi Input Berlapis (Joi Backend) | Middleware Joi menolak setiap payload tidak valid dengan HTTP 400 \+ pesan Bahasa Indonesia spesifik sebelum request dikirim ke Hugging Face Spaces. |
| FS-FR6 | Ketahanan Kegagalan & Mode Cadangan | Pada /ai/summary: jika AE timeout/401/500/503, Express langsung menyusun ringkasan cadangan dari data DB, menyimpan provider\_status='fallback', dan mengembalikan HTTP 200\. Pada /predict-fee: kembalikan HTTP 503 dengan pesan sederhana meminta tunggu 10 detik atau merujuk Master Tarif. |
| FS-FR7 | Pembatasan Klik Berulang & Indikator Status Ramah Awam | Tombol 'Buat Ringkasan AI Sekarang' otomatis nonaktif saat hasil periode & fingerprint sama sudah tersedia ('Ringkasan sudah terbaru'), dengan badge bahasa sehari-hari ('Ringkasan Otomatis' / 'Ringkasan Data Sistem' / 'Mode Uji Coba'). |
| FS-NFR1 | Keamanan Kredensial (Server-to-Server Only) | AI\_API\_SECRET hanya boleh tersimpan di backend/.env dan tidak boleh muncul di kode Frontend (VITE\_\*). Semua panggilan ke AE wajib lewat Backend Express. |
| FS-NFR2 | Toleransi Waktu Bangun Server Free Tier (Timeout 30s) | Instance Axios (http) di backend/src/services/ai.service.js wajib diset timeout: 30000 (30 detik) dan Frontend menampilkan pesan tunggu ramah bila proses \> 5 detik. |
| FS-NFR3 | Responsivitas Mobile-First | Seluruh kontrol Estimasi Tarif & Kartu Ringkasan AI harus nyaman dipakai pada viewport 390px dengan target sentuh \>= 44px dan angka Rupiah rata vertikal (tabular-nums). |

**3\. Peta Penyesuaian Kode FS Fase 5 (backend/ & frontend/) ke Integrasi Live AE**

Berdasarkan dokumentasi repositori di repo root (backend/ & frontend/) (README.md, README-PHASE5.md, dan prd\_sistem\_manajemen\_guru\_privat.md), Backend dan Frontend FS sudah dibangun dan di-deploy dengan AI\_MOCK\_MODE=true. Tabel berikut merangkum secara persis file mana yang perlu disesuaikan dan bagian mana yang tetap dipertahankan:

| File / Modul di Repo FS | Kondisi Fase 5 (backend/ & frontend/) | Penyesuaian untuk Integrasi Live AE |
| :---- | :---- | :---- |
| backend/prisma/schema.prisma& 6 Tabel DS \+ ai\_summary\_history | Sudah migrasi di PostgreSQL (Supabase/Neon). | TIDAK PERLU DIUBAH. Seluruh parameter tambahan di /ai-summary bersifat opsional di FastAPI dan tidak membutuhkan kolom baru di database. |
| backend/.env &backend/src/config/env.js | Memiliki AE\_API\_BASE\_URL & AI\_MOCK\_MODE=true. | Tambahkan AI\_API\_SECRET di backend/.env dan export aiApiSecret di backend/src/config/env.js (camelCase sesuai konvensi env.js). Saat pengujian live selesai, ubah AI\_MOCK\_MODE=false (dan set juga di dashboard Render). |
| backend/src/services/ai.service.js(instance axios http) | timeout: 12000 ms, belum ada header X-API-Key. | Ubah timeout menjadi 30000 ms dan tambahkan header default 'X-API-Key': env.aiApiSecret. |
| backend/src/validators/ai.validator.js | predictFeeSchema masih mewajibkan wilayah dan jarak\_km opsional. | Hapus field wilayah; wajibkan 4 field (jenis\_les, lokasi\_les, durasi\_menit, jarak\_km) dengan aturan kombinasi Joi (lihat Bab 6.2). |
| backend/src/services/ai.service.js | Mock /predict-fee masih mengembalikan area\_kategori; /ai-summary mengirim 5 field. | Hapus area\_kategori di mock /predict-fee. Di generateSummary(), tambahkan estimasi\_pemasukan, pemasukan\_bulan\_lalu, periode, dan filter\_tutor (ambil dari dashboard.service.js) \+ masukkan konteks filter ke data\_fingerprint. |
| frontend/src/pages/EstimasiTarifPage.jsx | Ada dropdown wilayah (Tegalglagah/Luar) & jarak 0.0 / 1.5 / 2.0 / 4.5 / 7.5 / 12.0 km. | Hapus dropdown wilayah; gunakan 4 opsi waktu tempuh universal berbasis geografi nyata Brebes (2.0 / 5.5 / 11.0 / 16.0 km), sembunyikan Durasi & Waktu Tempuh saat pilih 'Tempat', dan pakai label ramah pengguna desa (lihat Bab 4 & 7). |
| frontend/src/components/AiSummaryCard.jsx | Menampilkan status mock/success/fallback/cached, tetapi BELUM dipasang (di-import) di frontend/src/pages/DashboardPage.jsx. | Pasang \<AiSummaryCard month={month} tutorId={filter.tutor\_id} /\> di DashboardPage.jsx, tampilkan konteks periode & tutor di header kartu, alasan tombol nonaktif, dan terjemahkan status ke bahasa awam ('Ringkasan Otomatis' / 'Ringkasan Data Sistem' / 'Mode Uji Coba'). |

**Dasar Teknis Penyederhanaan Model: Model hanya memakai 4 fitur inti (tanpa wilayah/area\_kategori) karena 5 dari 8 tutor berdomisili di luar Tegalglagah dan uji statistik menunjukkan parameter desa hanya berkontribusi \< 0,5% (0,49% pada 155 data riil, terwakili oleh jarak\_km). Berbasis skema tarif resmi tarif.csv dengan 4 zona jarak kontinu sesuai kecepatan motor nyata di jalan desa Brebes (0,5-20,0 km; \~22-28 km/jam), Random Forest AE mencapai MAE Rp 171, R2 0,993, Exact Match 98,3%, dan Tolerance (+-Rp 5.000) 99,2% pada data uji teraugmentasi (catatan: asumsi tarif jarak dekat untuk tutor cabang tetap dikonfirmasi langsung ke Mbak Nella saat UAT).**

**4\. Desain UX Ramah Pengguna Desa & Pencegahan Salah Input**

Pengguna utama aplikasi (Mbak Nella dan 8 tutor di desa-desa Brebes) terbiasa memakai HP untuk WhatsApp dan bukan pengguna teknis. Hindari simbol matematika (\<=, \~, \>) atau istilah teknis/asing yang kurang akrab di layar pengguna. Terapkan enam standar penamaan dan tampilan berikut:

| Bagian Antarmuka | Potensi Salah Paham Pengguna | Standar Penamaan & Tampilan di Frontend |
| :---- | :---- | :---- |
| 1\. Pilihan 'Calistung' vs 'Mapel' | Anak SD kelas 1 yang belajar membaca/berhitung masuk Calistung atau Mapel? | Gunakan label \+ keterangan jenjang yang tegas:• Calistung \- Baca, Tulis, Hitung (PAUD / TK / SD Kelas 1-2)• Mapel \- Mata Pelajaran Sekolah / PR (SD / SMP) |
| 2\. Pilihan 'Tempat' vs 'Rumah' | 'Tempat' itu tempat siapa? Kalau siswa datang ke rumah tutor cabang di Slatri/Jagalempeni masuk yang mana? | Gunakan label yang menjelaskan siapa mendatangi siapa:• Siswa Datang ke Tempat Les / Rumah Tutor (Tetap Rp 15.000)• Tutor Datang ke Rumah Siswa (Privat ke Rumah)Saat pilih 'Tempat', sembunyikan Durasi & Jarak lalu tampilkan box info dinamis: Rp 15.000 untuk durasi standar (30-45 menit untuk Calistung; 45-90 menit untuk Mapel). |
| 3\. Pilihan 'Lama Belajar' | Kenapa durasi Mapel ada 45, 60, 90 menit? Mana yang biasa dipakai? | Gunakan bahasa sehari-hari dengan patokan umum:• Calistung: 30 Menit (Standar \- Biasa) \| 45 Menit (Tambah Waktu)• Mapel: 45 Menit (Standar \- Biasa) \| 60 Menit (1 Jam \- Paling Umum) \| 90 Menit (1,5 Jam \- Anak SMP / Lebih Lama) |
| 4\. 'Lama Perjalanan' (Titik Ukur & Sekali Jalan) | Dihitung dari Tegalglagah atau rumah tutor yang mengajar? Dihitung sekali jalan atau pulang-pergi? Naik motor atau jalan kaki? | Judul field: 'Jarak / Lama Perjalanan Tutor ke Rumah Siswa'Helper text: 'Hitung lama perjalanan naik motor sekali jalan dari rumah tutor yang mengajar ke rumah siswa (bukan pulang-pergi).'4 opsi selaras Google Maps & jalan desa Brebes (\~22-28 km/jam):• Dekat \- kurang dari 10 menit naik motor (di bawah 3 km) \-\> 2.0• Sedang \- 10-20 menit naik motor (sekitar 4-8 km) \-\> 5.5• Jauh \- 20-30 menit naik motor (sekitar 9-14 km) \-\> 11.0• Sangat Jauh \- lebih dari 30 menit naik motor (di atas 14 km) \-\> 16.0 |
| 5\. Arti 'Kisaran', 'Paket 8x/12x', & Batasan Simulasi | Apakah angka ini otomatis mengubah tagihan siswa? Sudah termasuk uang pendaftaran Rp 200.000 belum? | • Judul hasil: 'Saran Tarif per Pertemuan' (+ 'Kisaran Tarif Umum' bila range\_min \!= range\_max, atau 'Tarif Tetap Standar' bila sama).• Tulis paket sebagai: 'Paket 8x Pertemuan (2x/minggu)' & 'Paket 12x Pertemuan (3x/minggu)'.• Beri catatan di bawah hasil: 'Hanya simulasi hitung cepat (belum termasuk biaya pendaftaran siswa baru) dan tidak mengubah data tagihan siswa.'• Jika jarak\_km \> 14.0 (opsi Sangat Jauh), tampilkan kotak kuning: 'Perjalanan lebih dari 30 menit \- silakan bicarakan tambahan uang bensin dengan orang tua siswa.' |
| 6\. Status Kartu 'Ringkasan AI' di Dashboard | Kenapa tombolnya abu-abu/tidak bisa dipencet? Ini laporan bulan apa? Apa arti 'fallback'? | • Header kartu wajib menampilkan nama bulan & cakupan aktif (mis. 'Oktober 2026 • Semua Tutor').• Di bawah tombol nonaktif, tulis: 'Ringkasan sudah sesuai catatan terbaru. Tombol aktif lagi otomatis saat ada absensi atau pembayaran baru.'• Terjemahkan status sistem ke bahasa awam: success \-\> 'Ringkasan Otomatis', fallback \-\> 'Ringkasan Data Sistem', mock \-\> 'Mode Uji Coba'. |

**Wireframe Rujukan Halaman Estimasi Tarif (Mobile 390px)**

**Rujukan Wireframe UX Mobile-First (EstimasiTarifPage.jsx)**

| KONDISI A: Tutor Datang ke Rumah Siswa            KONDISI B: Siswa Datang ke Tempat Les\+------------------------------------------+       \+------------------------------------------+\| Estimasi Tarif Les (Alat Hitung Cepat)   \|       \| Estimasi Tarif Les (Alat Hitung Cepat)   \|\+------------------------------------------+       \+------------------------------------------+\| 1\. Jenis Les                             \|       \| 1\. Jenis Les                             \|\| \[ Mapel \- Pelajaran Sekolah (SD/SMP) v \] \|       \| \[ Calistung \- TK / SD Kelas 1-2      v \] \|\|                                          \|       \|                                          \|\| 2\. Tempat Belajar                        \|       \| 2\. Tempat Belajar                        \|\| \[ Tutor Datang ke Rumah Siswa        v \] \|       \| \[ Siswa ke Tempat Les / Rumah Tutor  v \] \|\|                                          \|       \|                                          \|\| 3\. Lama Belajar                          \|       \| \[i\] Tarif les di tempat tetap            \|\| \[ 60 Menit (1 Jam \- Paling Umum)     v \] \|       \|     Rp 15.000 per pertemuan              \|\|                                          \|       \|     (durasi standar 30-45 menit).        \|\| 4\. Jarak / Lama Perjalanan Tutor         \|       \|                                          \|\|    \*Naik motor sekali jalan dari rumah   \|       \|  (Lama belajar & perjalanan otomatis     \|\|     tutor yang mengajar (bukan PP)       \|       \|   disembunyikan agar tidak bingung)      \|\| \[ Sedang \- 10-20 menit (4-8 km)      v \] \|       \|                                          \|\|                                          \|       \|                                          \|\|       \[ Hitung Estimasi Tarif \]          \|       \|       \[ Hitung Estimasi Tarif \]          \|\+------------------------------------------+       \+------------------------------------------+\| Saran Tarif per Pertemuan:               \|       \| Tarif Tetap Standar:                     \|\| Rp 30.000 / pertemuan                    \|       \| Rp 15.000 / pertemuan                    \|\| Kisaran Tarif Umum: Rp 25.000 \- 35.000   \|       \| (Baris Kisaran disembunyikan karena fix) \|\| Simulasi Paket Bulanan:                  \|       \| Simulasi Paket Bulanan:                  \|\| \- 8x Pertemuan (2x/mgg)  : Rp 240.000    \|       \| \- 8x Pertemuan (2x/mgg)  : Rp 120.000    \|\| \- 12x Pertemuan (3x/mgg) : Rp 360.000    \|       \| \- 12x Pertemuan (3x/mgg) : Rp 180.000    \|\| \*Hitung cepat, belum termasuk biaya      \|       \| \*Hitung cepat, belum termasuk biaya      \|\|  daftar & tidak mengubah data tagihan.   \|       \|  daftar & tidak mengubah data tagihan.   \|\+------------------------------------------+       \+------------------------------------------+ |
| :---- |

**5\. Kontrak API & Kamus Parameter Lengkap untuk Tim Full-Stack**

Agar tidak tertukar antara endpoint aplikasi web milik FS dan endpoint microservice milik AE, komunikasi berjalan dalam 2 lapis terpisah:  
• Lapis 1 (Frontend React \<-\> Backend Express): Memakai URL /api/v1/ai/\* dan Envelope JSON standar Express ({ status, message, data }).  
• Lapis 2 (Backend Express \<-\> FastAPI AE): Memakai URL {AE\_API\_BASE\_URL}/\* dengan header X-API-Key dan JSON datar.

**5.1 Alur & Kamus Parameter POST /predict-fee (Estimasi Tarif)**

Frontend mengirim 4 parameter ke POST /api/v1/ai/predict-fee \-\> Express memvalidasi lewat Joi \-\> Express meneruskan 4 parameter yang sama persis ke POST {AE\_API\_BASE\_URL}/predict-fee dengan header X-API-Key.

| Parameter | Tipe & Status | Aturan Nilai & Penjelasan untuk FS |
| :---- | :---- | :---- |
| jenis\_les | string (Wajib) | Hanya 'Calistung' atau 'Mapel'. |
| lokasi\_les | string (Wajib) | Hanya 'Tempat' (siswa datang ke tempat les / rumah tutor) atau 'Rumah' (tutor datang ke rumah siswa). |
| durasi\_menit | integer (Wajib) | Calistung hanya boleh 30 atau 45; Mapel hanya boleh 45, 60, atau 90\. Saat UI memilih 'Tempat', Frontend otomatis mengirim 30 (Calistung) atau 60 (Mapel). |
| jarak\_km | float (Wajib) | Saat 'Tempat' wajib 0.0. Saat 'Rumah' wajib \> 0.0 s.d. 20.0 (dikirim dari 4 pilihan UI: 2.0, 5.5, 11.0, atau 16.0). |

Wajib mengirim header Content-Type: application/json dan X-API-Key: \<AI\_API\_SECRET\>. Batas pengamanan di sisi AE memastikan jarak \> 3.0 km tidak pernah turun di bawah batas daftar harga resmi (Calistung Rp 20.000, Mapel Rp 25.000):

**Kontrak Final POST /predict-fee**

| // REQUEST: POST {AE\_API\_BASE\_URL}/predict-fee// Header: X-API-Key: \<AI\_API\_SECRET\>{  "jenis\_les": "Mapel",  "lokasi\_les": "Rumah",  "durasi\_menit": 60,  "jarak\_km": 5.5}// RESPONSE 200 OK (Kasus bervariasi: Rumah \+ jarak \> 3.0 km){  "status": "success",  "recommended\_fee": 30000,  "range\_min": 25000,  "range\_max": 35000,  "paket\_8x": 240000,  "paket\_12x": 360000,  "currency": "IDR",  "explanation": "Saran tarif Mapel privat ke rumah untuk durasi 60 menit dengan perjalanan sedang (10-20 menit naik motor)."}// RESPONSE 200 OK (Kasus tetap: Tempat atau jarak \<= 3.0 km){  "status": "success",  "recommended\_fee": 15000,  "range\_min": 15000,  "range\_max": 15000,  "paket\_8x": 120000,  "paket\_12x": 180000,  "currency": "IDR",  "explanation": "Tarif tetap les di tempat untuk Calistung adalah Rp 15.000 per pertemuan (durasi standar 30-45 menit)."} |
| :---- |

* **HTTP 401 Unauthorized:** Header X-API-Key kosong atau tidak cocok dengan AI\_API\_SECRET.  
* **HTTP 422 Unprocessable Entity:** Kombinasi invalid (misal Calistung+60, Mapel+30, Tempat+jarak\>0, Rumah+jarak=0).  
* **Peringatan Perjalanan Sangat Jauh (\> 14.0 km / \> 30 menit):** Prediksi tetap mengikuti durasi (Calistung Rp 25.000; Mapel Rp 40.000 / Rp 45.000 / Rp 50.000) disertai catatan pembicaraan tambahan uang bensin di field explanation.

**5.2 Alur & Kamus Parameter POST /ai-summary (Ringkasan Bisnis)**

Berbeda dengan estimasi tarif, pada fitur Ringkasan AI:  
1\. Frontend (AiSummaryCard.jsx) cukup mengirim filter periode & tutor (mis. { periode\_bulan: '2026-10', tutor\_id: '' }) ke Express POST /api/v1/ai/summary.  
2\. Backend Express mengambil agregat KPI dari dashboard.service.js (Prisma), lalu mengirim 2 parameter wajib \+ hingga 7 parameter opsional di bawah ini ke FastAPI AE POST {AE\_API\_BASE\_URL}/ai-summary.  
3\. Express menyimpan hasilnya ke tabel ai\_summary\_history (kolom yang ada sudah cukup, tidak perlu migrasi ulang), lalu membungkusnya ke Envelope JSON ({ status, message, data }) untuk React.

| Parameter ke AE | Tipe & Status | Sumber Query DB PostgreSQL (dashboard.service.js) & Manfaat |
| :---- | :---- | :---- |
| total\_pemasukan | integer \>= 0 (Wajib) | SUM(pembayaran.nominal) pada bulan & filter tutor terpilih (KPI 1). |
| sesi\_hadir | integer \>= 0 (Wajib) | COUNT(sesi) dengan status \= 'Hadir' pada bulan & filter tutor terpilih (KPI 3). |
| murid\_aktif | integer \>= 0 (Opsional, default 0\) | COUNT(DISTINCT sesi.siswa\_id) dengan status \= 'Hadir' pada periode terpilih (atau fallback jumlah siswa aktif sesuai filter). |
| top\_kategori | string \| null (Opsional, default null) | Jenis les dengan sesi hadir terbanyak ('Calistung' atau 'Mapel'). |
| tagihan\_pending | integer \>= 0 (Opsional, default 0\) | Langsung ambil dari data.meta.tagihan\_pending di dashboard.service.js (jumlah siswa aktif yang belum tercatat membayar pada periode terpilih). |
| estimasi\_pemasukan | integer \>= 0 \| null (Opsional, default null) | SUM(sesi.tarif\_dipakai) untuk status \= 'Hadir' (KPI 2). Membantu AI menjelaskan apakah uang masuk sudah sesuai perkiraan sesi. |
| pemasukan\_bulan\_lalu | integer \>= 0 \| null (Opsional, default null) | SUM(pembayaran.nominal) bulan sebelumnya. Catatan FS: dashboard.service.js sudah menghitung previousPayments.\_sum.nominal untuk delta %, tinggal ekspos pemasukan\_bulan\_lalu: previousPayments.\_sum.nominal \|\| 0 di objek kpi agar bisa langsung dibaca ai.service.js. |
| periode | string \| null (Opsional, default null) | Format YYYY-MM (mis. '2026-10'). Otomatis diubah sisi AE menjadi 'Oktober 2026' agar AI tidak salah menyebut 'bulan ini' saat melihat arsip. |
| filter\_tutor | string \| null (Opsional, default null) | Nama tutor terpilih (mis. 'Miss Susi') atau 'Semua Tutor' agar narasi AI sesuai cakupan filter yang dibuka user. |

**Kontrak Lengkap FE \<-\> Express \<-\> FastAPI AE untuk POST /ai-summary dan GET /health**

| // A. Request dari Frontend React \-\> Express (POST /api/v1/ai/summary){  "periode\_bulan": "2026-10",  // format YYYY-MM (dipetakan Express \-\> "periode" saat panggil FastAPI)  "tutor\_id": ""               // kosong / null \= Semua Tutor}// B. Request dari Express \-\> FastAPI AE (POST {AE\_API\_BASE\_URL}/ai-summary, Header: X-API-Key){  "total\_pemasukan": 32615000,     // wajib (int \>= 0\)  "sesi\_hadir": 1519,              // wajib (int \>= 0\)  "murid\_aktif": 152,              // opsional (default: 0\)  "top\_kategori": "Calistung",     // opsional (default: null)  "tagihan\_pending": 7,            // opsional (default: 0\)  "estimasi\_pemasukan": 32300000,  // opsional (sudah ada di KPI 2 FS)  "pemasukan\_bulan\_lalu": 31365000,// opsional (sudah ada di delta KPI 1 FS)  "periode": "2026-10",            // opsional (diubah otomatis \-\> "Oktober 2026")  "filter\_tutor": "Semua Tutor"    // opsional (konteks filter tutor)}// C. Response FastAPI AE \-\> Express (200 OK):{  "status": "success", // atau "fallback" jika Gemini limit / total\_pemasukan & sesi\_hadir \== 0  "summary\_text": "Halo Mbak Nella, pada Oktober 2026 (Semua Tutor) tercatat 1.519 sesi les dengan pemasukan Rp 32.615.000, naik sekitar 4,0% dibanding bulan sebelumnya. Program Calistung paling banyak diikuti, dan ada 7 catatan pembayaran yang perlu dicek kembali."}// D. GET {AE\_API\_BASE\_URL}/health  (Tanpa X-API-Key, untuk keep-alive cron-job.org)// Response 200 OK: { "status": "awake", "model\_loaded": true, "auth\_enabled": true } |
| :---- |

**6\. Implementasi Kode Backend Express (Folder /backend)**

**6.1 Environment Variables & Axios Client (env.js & ai.service.js)**

**Tambahan variabel lingkungan Backend (jangan letakkan AI\_API\_SECRET di frontend/.env)**

| \# backend/.env (dan backend/.env.example \- juga set di dashboard Render)AE\_API\_BASE\_URL="https\://\<username\>-\<space-name\>.hf.space"AI\_API\_SECRET="isi-token-rahasia-yang-sama-dengan-ae"AI\_MOCK\_MODE=false |
| :---- |

**backend/src/services/ai.service.js (instance axios http)**

| // Di backend/src/services/ai.service.js (env sudah di-import dari ../config/env)// Ganti baris const http \= axios.create(...) di bagian atas backend/src/services/ai.service.js:const http \= axios.create({  baseURL: env.aeApiBaseUrl,  timeout: 30000, // 30 detik agar aman saat Hugging Face Spaces bangun dari sleep  headers: {    'Content-Type': 'application/json',    ...(env.aiApiSecret ? { 'X-API-Key': env.aiApiSecret } : {}),  },}); |
| :---- |

**6.2 Validasi Input Ketat dengan Joi (backend/src/validators/ai.validator.js)**

**backend/src/validators/ai.validator.js**

| // backend/src/validators/ai.validator.jsconst Joi \= require('joi');const predictFeeSchema \= Joi.object({  jenis\_les: Joi.string().valid('Calistung', 'Mapel').required().messages({    'any.only': 'Jenis les hanya boleh Calistung atau Mapel.',    'any.required': 'Jenis les wajib dipilih.',  }),  lokasi\_les: Joi.string().valid('Tempat', 'Rumah').required().messages({    'any.only': 'Tempat belajar hanya boleh Tempat atau Rumah.',    'any.required': 'Tempat belajar wajib dipilih.',  }),  durasi\_menit: Joi.number()    .integer()    .when('jenis\_les', {      is: 'Calistung',      then: Joi.valid(30, 45).messages({        'any.only': 'Untuk Calistung, lama belajar hanya boleh 30 atau 45 menit.',      }),      otherwise: Joi.valid(45, 60, 90).messages({        'any.only': 'Untuk Mapel, lama belajar hanya boleh 45, 60, atau 90 menit.',      }),    })    .required(),  jarak\_km: Joi.number()    .when('lokasi\_les', {      is: 'Tempat',      then: Joi.valid(0).default(0).messages({        'any.only': 'Untuk les di Tempat, jarak harus 0.',      }),      otherwise: Joi.number().greater(0).max(20).required().messages({        'number.greater': 'Untuk privat ke Rumah, perkiraan lama perjalanan wajib dipilih.',        'number.max': 'Jarak maksimal yang didukung alat hitung adalah 20 km.',        'any.required': 'Perkiraan lama perjalanan ke rumah siswa wajib dipilih.',      }),    }),});const summaryRequestSchema \= Joi.object({  periode\_bulan: Joi.string()    .pattern(/^\\d{4}-\\d{2}\$/)    .optional()    .messages({      'string.pattern.base': 'Format periode harus YYYY-MM (contoh: 2026-10).',    }),  tutor\_id: Joi.string().trim().allow('', null).optional(),});exports.predictFee \= predictFeeSchema;exports.summary \= summaryRequestSchema; |
| :---- |

**6.3 Checklist Penyesuaian backend/src/services/ai.service.js**

* **Mode Simulasi (AI\_MOCK\_MODE=true):** Pastikan respons dummy /predict-fee memakai format 8 field standar tanpa field area\_kategori.  
* **Error Handling predictFee():** Jika 401 \-\> log konfigurasi AI\_API\_SECRET di server & balas 503 ramah ke user; jika 422 \-\> balas 400/422; jika timeout/network \-\> balas 503 dengan bahasa awam ke layar HP: 'Sistem hitung tarif sedang menyiapkan data. Mohon tunggu sekitar 10 detik lalu tekan Hitung lagi.'  
* **Cache, Konteks, & Fallback generateSummary(): Sertakan periode, tutor\_id, total\_pemasukan, sesi\_hadir, estimasi\_pemasukan, dan tagihan\_pending ke dalam data\_fingerprint agar cache tidak tertukar antar bulan atau antar tutor; kirim juga estimasi\_pemasukan, pemasukan\_bulan\_lalu, periode, dan filter\_tutor ke AE; pertahankan fallback cadangan dari data DB saat AE gagal/timeout, petakan periode\_bulan \-\> periode ke FastAPI, dan JANGAN jalankan prisma.aiSummaryHistory.create() ulang saat cached \=== true agar riwayat tidak dobel.**

**7\. Implementasi Kode Frontend React (Folder /frontend)**

**7.1 Konstanta Label Ramah Pengguna & Penguncian State (EstimasiTarifPage.jsx)**

**Snippet Label Ramah Pengguna & Penguncian State (EstimasiTarifPage.jsx)**

| // Konstanta di frontend/src/pages/EstimasiTarifPage.jsxexport const JENIS\_OPTIONS \= \[  { label: 'Calistung \- Baca, Tulis, Hitung (PAUD / TK / SD Kelas 1-2)', value: 'Calistung' },  { label: 'Mapel \- Mata Pelajaran Sekolah / PR (SD / SMP)', value: 'Mapel' },\];export const LOKASI\_OPTIONS \= \[  { label: 'Siswa Datang ke Tempat Les / Rumah Tutor (Tetap Rp 15.000)', value: 'Tempat' },  { label: 'Tutor Datang ke Rumah Siswa (Privat ke Rumah)', value: 'Rumah' },\];export const DURASI\_MAP \= {  Calistung: \[    { label: '30 Menit (Standar \- Biasa)', value: 30 },    { label: '45 Menit (Tambah Waktu)', value: 45 },  \],  Mapel: \[    { label: '45 Menit (Standar \- Biasa)', value: 45 },    { label: '60 Menit (1 Jam \- Paling Umum)', value: 60 },    { label: '90 Menit (1,5 Jam \- Anak SMP / Lebih Lama)', value: 90 },  \],};// Judul UI: "Jarak / Lama Perjalanan Tutor ke Rumah Siswa"// Helper UI: "Hitung lama perjalanan naik motor sekali jalan dari rumah tutor yang mengajar ke rumah siswa (bukan pulang-pergi)."export const TRAVEL\_TIME\_OPTIONS \= \[  { label: 'Dekat \- kurang dari 10 menit naik motor (di bawah 3 km)', value: 2.0 },  { label: 'Sedang \- 10-20 menit naik motor (sekitar 4-8 km)', value: 5.5 },  { label: 'Jauh \- 20-30 menit naik motor (sekitar 9-14 km)', value: 11.0 },  { label: 'Sangat Jauh \- lebih dari 30 menit naik motor (di atas 14 km)', value: 16.0 },\];// Di EstimasiTarifPage.jsx:const handleJenisChange \= (newJenis) \=\> {  const validValues \= DURASI\_MAP\[newJenis\].map((d) \=\> d.value);  const nextDurasi \= validValues.includes(durasi)    ? durasi    : (newJenis \=== 'Calistung' ? 30 : 60);  setJenisLes(newJenis);  setDurasi(nextDurasi);};const handleLokasiChange \= (newLokasi) \=\> {  setLokasiLes(newLokasi);  setJarakKm(newLokasi \=== 'Rumah' ? (jarakKm \> 0 ? jarakKm : 2.0) : 0);};// Info dinamis saat lokasiLes \=== 'Tempat':const tempatInfoText \=  jenisLes \=== 'Calistung'    ? 'Tarif les di tempat tetap Rp 15.000 per pertemuan (durasi standar 30-45 menit).'    : 'Tarif les di tempat tetap Rp 15.000 per pertemuan (durasi standar 45-90 menit).';// Payload final ke Express (POST /api/v1/ai/predict-fee):const payload \= {  jenis\_les: jenisLes,  lokasi\_les: lokasiLes,  durasi\_menit: lokasiLes \=== 'Tempat' ? (jenisLes \=== 'Calistung' ? 30 : 60\) : Number(durasi),  jarak\_km: lokasiLes \=== 'Tempat' ? 0 : Number(jarakKm),}; |
| :---- |

**7.2 Checklist UX Kartu Ringkasan AI (AiSummaryCard.jsx)**

* **Konteks Periode & Alasan Tombol Nonaktif:** Selalu tampilkan nama bulan Indonesia & filter tutor aktif pada judul kartu (mis. 'Oktober 2026 • Semua Tutor'), serta keterangan 'Ringkasan sudah sesuai catatan terbaru. Tombol aktif lagi otomatis saat ada absensi atau pembayaran baru.' di bawah tombol nonaktif.  
* **Terjemahkan Status ke Bahasa Sehari-hari:** success \-\> 'Ringkasan Otomatis'; fallback \-\> 'Ringkasan Data Sistem'; mock \-\> 'Mode Uji Coba'. Tambahkan teks loading bila proses \> 5 detik: 'Sedang menyusun ringkasan keuangan... mohon tunggu sebentar.'

**8\. Strategi Keep-Alive, Pengujian Integrasi & Konfirmasi UAT**

* **Keep-Alive & Pra-Demo:** AE menjadwalkan cron-job.org GET /health setiap 6 jam agar Hugging Face Spaces (batas tidur 48 jam) tetap aktif. Karena Backend Express di Render Free Tier memiliki batas tidur lebih singkat (15 menit tanpa trafik, waktu bangun 30-50 detik), tim FS disarankan ikut mendaftarkan GET \<render-url\>/api/v1/health ke cron-job.org tiap 10-14 menit khusus pada jam operasional (08.00-21.00) atau hari demo/UAT (hindari ping 24/7 jika akun Render memiliki lebih dari 1 free service agar kuota 750 jam/bulan tidak habis), serta tetap membuka kedua endpoint /health 5 menit sebelum sesi UAT.

| No | Skenario Uji | Yang Dicek FS | Hasil Wajib |
| :---- | :---- | :---- | :---- |
| 1 | GET {AE\_API\_BASE\_URL}/health di browser | Status Space AE | HTTP 200 dengan model\_loaded: true & auth\_enabled: true. |
| 2 | Pilih Calistung \+ 'Siswa Datang ke Tempat Les / Rumah Tutor' | Kondisi UI & Label | Durasi & Jarak disembunyikan; muncul info 30-45 menit; baris Kisaran disembunyikan; tampil Rp 15.000 (Tarif Tetap Standar). |
| 3 | Pilih Mapel \+ 'Tutor Datang ke Rumah Siswa' \+ 60 mnt \+ Sedang (5.5 km) | Mapping & output | Tampil Rp 30.000, Kisaran Tarif Umum Rp 25.000 \- Rp 35.000, Paket 8x Rp 240.000 / 12x Rp 360.000. |
| 4 | Pilih Mapel \+ Rumah \+ 90 mnt \+ Sangat Jauh (16.0 km) | Peringatan \> 14 km | Tampil Rp 50.000 \+ kotak peringatan pembicaraan tambahan uang bensin. |
| 5 | Uji negatif Postman: kirim Calistung \+ 60 mnt ke Express | Validasi Joi Express | Ditolak Joi HTTP 400 sebelum menembak FastAPI AE. |
| 6 | Uji keamanan: salahkan AI\_API\_SECRET sementara di .env | Validasi X-API-Key | AE menolak 401; Express mengembalikan error 503 ramah ke UI tanpa crash. |
| 7 | Klik 'Buat Ringkasan AI Sekarang' pada Dashboard (Oktober 2026\) | Gemini \+ DB \+ Cache | Ringkasan teks polos tanpa '\*\*' tampil dengan konteks Oktober 2026 & tren bulan lalu, masuk ke ai\_summary\_history, tombol nonaktif. |
| 8 | Matikan/salahkan AE\_API\_BASE\_URL lalu klik Ringkasan AI | Ketahanan Fallback | Express tetap membalas HTTP 200 dengan badge 'Ringkasan Data Sistem' dan log provider\_status='fallback'. |

| Konfirmasi saat Demo UAT dengan Mbak Nella (Founder)Tanyakan dua hal ini langsung saat sesi UAT:1\. 'Bu, untuk tutor yang tinggal di desa luar Tegalglagah (seperti Miss Naily di Slatri atau Miss Susi di Jagalempeni), jika mengajar privat ke rumah siswa yang jaraknya kurang dari 10 menit naik motor dari rumah tutor tersebut, apakah tarifnya memakai tarif dekat (Rp 15.000/20.000) atau tetap tarif area luar (Rp 20.000-50.000)?'2\. 'Bu, untuk Mapel privat ke rumah durasi 90 menit ke desa terjauh (sekitar 20-30 menit naik motor), biasanya Ibu mematok Rp 45.000 atau langsung Rp 50.000?'Jawaban Mbak Nella akan menjadi dasar kalibrasi ulang data bila diperlukan pasca-UAT. |
| :---- |

