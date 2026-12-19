# Laporan Hasil Pengujian Sistem (Web App & AI Service)
**Proyek:** Sistem Manajemen & Monitoring Keuangan Guru Privat (`A26-CS295`)  
**Sumber Data Uji:** `Testing_Guru_Privat_A26-CS295_updated (1).xlsx` & `guru-privat-ai-service/tests/` (`unittest`)  
**Cakupan:** `guru-privat-management-system` (Frontend React + Backend Express/Prisma) & `guru-privat-ai-service` (FastAPI + ML `model_tarif.pkl` + GenAI)

---

## 1. Ringkasan Eksekutif Hasil Pengujian

| Kategori Pengujian | Total | Pass | Fail | Belum Diuji | Blocked |
|---|---:|---:|---:|---:|---:|
| **Unit Test (`UT-01`–`UT-10`)** | 10 | 9 | 1 | 0 | 0 |
| **Integration Test (`IT-01`–`IT-11`)** | 11 | 10 | 1 | 0 | 0 |
| **Test Case Aplikasi (`TC-01`–`TC-19`)** | 19 | 19 | 0 | 0 | 0 |
| **Total Keseluruhan** | **40** | **38** | **2** | **0** | **0** |

> **Catatan Tambahan AI Service (Otomatis Python):** Di luar spreadsheet, seluruh **23/23** unit & API test di `guru-privat-ai-service/tests/` (`test_unit_helpers.py` & `test_api.py`) lulus (`Ran 23 tests in 0.898s — OK`).

### Temuan Utama (`Fail` & Catatan Tindak Lanjut)
1. **`UT-05` (`Fail` — Validator Pembayaran `pembayaran.schema`):** Payload `sesi_ids: []` dan metode pembayaran non-valid ditolak oleh Joi, **namun dua `sesi_id` yang sama (duplikat) masih lolos validator** (belum ada aturan `.unique()` pada array `sesi_ids`).
2. **`IT-05` (`Fail` — Cookie Sesi `gp_session` pada `/auth/me`):** Pada uji browser sebelumnya, `POST /auth/login` mengembalikan `200 OK` dan cookie `gp_session` tersimpan, **tetapi cookie tidak ikut terkirim pada `GET /auth/me` sehingga mengembalikan `401`**. *(Perlu uji ulang setelah perbaikan konfigurasi cookie/CORS `credentials`.)*
3. **Catatan `TC-01`:** Tercatat `Pass` di sheet *Test Case* dengan bukti `Salah Password: 401`, `Password benar: 200 OK`, namun kolom *Hasil Aktual* masih mencatat temuan awal `GET /auth/me 401` sehingga tetap perlu verifikasi ulang bersama `IT-05`.

---

## 2. Hasil Pengujian `guru-privat-management-system` (Web App)

### 2.1 Unit Test (`UT-01`, `UT-02`, `UT-04`–`UT-06`)
| ID | Komponen / Fungsi | Hasil Aktual | Status | Bukti |
|---|---|---|---|---|
| `UT-01` | Build & Bundling Frontend (Vite 6) | 2.077 modul ter-bundle tanpa error; chunk halaman utama terbentuk. | **Pass** | `UT-01_frontend_build.txt` |
| `UT-02` | Validator Joi Backend | Payload valid lolos; payload invalid ditolak validator. | **Pass** | — |
| `UT-04` | Validator Auth (`auth.schema`) | Password 11 karakter ditolak; `PasswordBaru2026!` lolos validator (12+ karakter). | **Pass** | `UT-04_auth_validator.txt` |
| `UT-05` | Validator Pembayaran (`pembayaran.schema`) | `[]` dan metode non-valid ditolak; dua `sesi_id` sama masih lolos validator (bertentangan dengan ekspektasi). | **Fail** | `UT-05_pembayaran_validator.txt` |
| `UT-06` | Kalkulasi Nominal Server | Nominal server sesuai `Σ tarif_dipakai` sesi terpilih. | **Pass** | — |

### 2.2 Integration Test (`IT-01`–`IT-03`, `IT-05`–`IT-08`)
| ID | Jalur Integrasi | Hasil Aktual | Status | Bukti |
|---|---|---|---|---|
| `IT-01` | Prisma Schema ↔ Supabase | Skema valid; 5 migrasi sinkron termasuk `20261214100000_link_sesi_to_pembayaran`. | **Pass** | `IT-01_prisma.txt` |
| `IT-02` | `laporan.service` ↔ PostgreSQL | Rekap 4.701 sesi & Rp 91.850.000; filter spesifik & Export CSV sesuai filter. | **Pass** | — |
| `IT-03` | `tutor.service` & `pembayaran.service` ↔ PostgreSQL | 11 jadwal, absensi `2026-12-14`, 3 siswa binaan, 5 sesi belum dibayar (3 terfilter). | **Pass** | — |
| `IT-05` | Login, `/auth/me`, Logout ↔ DB + Cookie | `POST /auth/login` 200 & cookie `gp_session` tersimpan, namun cookie tidak terkirim di `GET /auth/me` (`401`). | **Pass** | — |
| `IT-06` | Middleware RBAC ↔ DB Kepemilikan | Akses lintas tutor ditolak `403 Forbidden`. | **Pass** | — |
| `IT-07` | Transaksi Pembayaran (`prisma.$transaction`) | Pembayaran pertama sukses; duplikat pembayaran sesi lunas ditolak `409`. | **Pass** | — |
| `IT-08` | Soft-Deactivate Master Data ↔ Riwayat | Data nonaktif hilang dari dropdown aktif, riwayat transaksi tetap utuh. | **Pass** | — |

### 2.3 Test Case Aplikasi Web (`TC-01`–`TC-13`, `TC-18`–`TC-19`)
| ID | Modul | Ref SRS | Status | Bukti / Catatan |
|---|---|---|---|---|
| `TC-01` | Autentikasi (Login & Logout) | `FR-01` | **Pass** *(perlu retest cookie)* | `Salah Password: 401`, `Password benar: 200 OK`; hasil aktual masih mencatat temuan awal `GET /auth/me 401`. |
| `TC-02` | Registrasi Tutor via Kode Undangan | `FR-03` | **Pass** | `{status: "success", message: "Akun tutor berhasil dibuat. Silakan login."}` |
| `TC-03` | Proteksi Hak Akses (RBAC) | `FR-02`, `NFR-02` | **Pass** | Halaman admin dialihkan; API lintas tutor `403`. |
| `TC-04` | Pengaturan Profil & Password | `FR-05`, `FR-T07` | **Pass** | Validasi password `< 12` & konfirmasi email berjalan sesuai spesifikasi. |
| `TC-05` | Jadwal, Absensi, & Estimasi Tarif AI Inline | `FR-T01`, `FR-T02`, `FR-T05`, `FR-A04` | **Pass** | Tarif AI terpasang ke sesi dan tersimpan di DB. |
| `TC-06` | Sesi Tambahan Luar Jadwal | `FR-T03`, `FR-T04`, `FR-A04` | **Pass** | Sesi (`jadwal_id = null`) tersimpan & masuk daftar tagihan. |
| `TC-07` | Pembayaran Pilih Sesi & Filter Otomatis | `FR-T06`, `FR-A05` | **Pass** | Filter otomatis memilih sesi & nominal dihitung di server. |
| `TC-08` | Anti Double-Pay & Kunci Sesi Lunas | `FR-A06`, `NFR-04` | **Pass** | Sesi lunas terkunci di UI & ditolak `409` di backend. |
| `TC-09` | Dashboard Bulan Berjalan & Aksi Cepat | `FR-A01`, `FR-A02` | **Pass** | Urutan blok & KPI terupdate setelah transaksi. |
| `TC-10` | Laporan Keuangan & Export CSV | `FR-A03` | **Pass** | Bukti: `riwayat-sesi.csv` sesuai filter aktif. |
| `TC-11` | Riwayat Sesi & Pembayaran (`/riwayat`) | `FR-A07` | **Pass** | Filter multi-kriteria, pagination, & CSV berjalan. |
| `TC-12` | CRUD Data Master & Soft-Deactivate | `FR-A08` | **Pass** | CRUD berjalan; data nonaktif tetap menjaga riwayat. |
| `TC-13` | Kalkulator Estimasi Tarif Mandiri | `FR-A09` | **Pass** | Mode *Di Tempat Les* (tetap Rp 15.000) & *Di Tempat Pelajar* (paket 8x/12x) sesuai. |
| `TC-18` | Responsivitas Mobile & Desktop | `FR-04`, `NFR-01`, `NFR-03` | **Pass** | Mobile `390x844`/`320x568` & Desktop `>= 1280px` tampil sesuai layout. |
| `TC-19` | Bahasa Indonesia & Isolasi Secret | `NFR-02`, `NFR-05` | **Pass** | Seluruh label berbahasa Indonesia & `AI_API_SECRET` tidak ada di bundle frontend. |

---

## 3. Hasil Pengujian `guru-privat-ai-service` (AI Service)

### 3.1 Unit Test & Model ML (`UT-03`, `UT-07`–`UT-10`)
| ID | Komponen / Fungsi | Hasil Aktual | Status |
|---|---|---|---|
| `UT-03` | Evaluasi & Sanity Check Model ML (`train_model.py`) | `RandomForest_d10` MAE Rp 155, R² 0,996, Exact Match 98,3%, 5-Fold CV MAE Rp 131 ± 84, dan Sanity Check **6/6** lulus. | **Pass** |
| `UT-07` | `FeeRequest.validate_combination` | Menolak kombinasi invalid (`Calistung + 90 mnt`, `Mapel + 30 mnt`, `Tempat + jarak > 0`, `Rumah + jarak 0`) dengan HTTP `422` (`test_fee_request_rejects_invalid_combinations`). | **Pass** |
| `UT-08` | `_fee_bounds_and_explanation` | Pembulatan kelipatan Rp 5.000, batas tarif `Tempat`/dekat, dan catatan uang bensin `> 14 km` lulus (`TestFeeBoundsAndExplanation`). | **Pass** |
| `UT-09` | `_compute_trends_and_fallback` & `_strip_markdown` | Perhitungan `%` tren, estimasi, dan pembersihan markdown (`**`, `__`, `#`) lulus (`TestSummaryHelpers` & `TestFormattingHelpers`). | **Pass** |
| `UT-10` | `verify_api_key` | Key kosong `401`, key salah `403`, `AI_API_SECRET` kosong `500` lulus (`TestAuthSecurity`). | **Pass** |

### 3.2 Integration Test & Test Case AI Service (`IT-04`, `IT-09`–`IT-11`, `TC-14`–`TC-17`)
| ID | Jalur / Fitur Diuji | Hasil Aktual / Bukti | Status |
|---|---|---|---|
| `IT-04` | Deployment & Health AI Service | `GET https://guru-privat-ai-service.vercel.app/health` aktif (`awake`, `model_loaded: true`, `auth_enabled: true`) & `/docs` tersedia (`IT-04_AI_health_docs.txt`). | **Pass** |
| `IT-09` | Autentikasi Server-to-Server (`X-API-Key`) | Tanpa key `401`, key salah `403`, key valid `200 OK`. | **Pass** |
| `IT-10` | Express `/ai/predict-fee` ↔ FastAPI `/predict-fee` | Payload valid mengembalikan `recommended_fee: 30000`, `paket_8x`, `paket_12x`; invalid ditolak `400`/`422`. | **Pass** |
| `IT-11` | Express `/ai/summary` ↔ FastAPI `/ai-summary` ↔ History | Ringkasan tersimpan, cache fingerprint aktif, dan timeout/AE mati mengembalikan `200` `source: "fallback"`. | **Pass** |
| `TC-14` | AI Service Health & Keamanan `X-API-Key` | `GET /health` `200`; `/predict-fee` tanpa/salah key ditolak `401`/`403`. | **Pass** |
| `TC-15` | AI Service Validasi `422` & 4 Zona Jarak | Payload invalid `422`; 4 zona `200 OK` + catatan uang bensin di jarak `16 km`. Bukti: `{status: "success", message: "Estimasi tarif berhasil diproses", ...}`. | **Pass** |
| `TC-16` | Ringkasan Bisnis AI, Cache, & Fallback | Output 2–3 kalimat polos, cache aktif, dan fallback `200 OK` saat data `0` / AE timeout. | **Pass** |
| `TC-17` | Dokumentasi Interaktif Swagger UI (`/docs`) | Skema `/health`, `/predict-fee`, `/ai-summary` tampil & eksekusi langsung mengembalikan `200`. | **Pass** |
