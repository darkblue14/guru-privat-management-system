# Laporan Unit Test (Pengujian Unit)
**Proyek:** Sistem Manajemen & Monitoring Keuangan Guru Privat (`A26-CS295`)  
**Cakupan:** Pengujian komponen/fungsi terisolasi pada Frontend, Backend Express, dan Microservice AI (`guru-privat-ai-service`)  
**Acuan:** [01_SRS_Guru_Privat.md](./01_SRS_Guru_Privat.md)

---

## 1. Ringkasan Unit Test yang Sudah Terverifikasi

| ID | Komponen / Modul | Metode / Perintah Uji | Hasil yang Diamati | Status |
|---|---|---|---|---|
| **UT-01** | **Build & Bundling Frontend** | `npm run build --prefix frontend` (Vite 6) | Seluruh modul (`2077 modules`) ter-bundle bersih tanpa error; halaman terpecah per *chunk* (`DashboardPage`, `LaporanPage`, `AbsensiPage`, `PaymentFlow`, `MasterPage`, dll.). | ✅ Lulus |
| **UT-02** | **Validator Joi Backend** | Uji skema `absensi`, `tutor`, `pembayaran`, `laporan`, `auth` | Payload valid lolos; payload invalid (mis. `sesi_ids: []` pada pembayaran atau password `< 12` karakter) ditolak oleh validator. | ✅ Lulus |
| **UT-03** | **Evaluasi & Sanity Check Model ML** | `uv run python model_plan/train_model.py` (`guru-privat-ai-service`) | `RandomForest_d10` mencapai MAE Rp 155, R² 0,996, Exact Match 98,3%, 5-Fold CV MAE Rp 131 ± 84, dan lolos **6/6** skenario *Sanity Check* (termasuk setelah `joblib.load`). | ✅ Lulus |

---

## 2. Daftar Unit Test Terperinci (Backend & AI Service)

> **Petunjuk Pengisian:** Jalankan unit test untuk item yang masih `[ ]`, isi hasil aktual, dan ubah status menjadi `✅ Lulus` atau `❌ Gagal`.

### 2.1 Backend Express (Validasi & Logika Bisnis)
| ID | Unit / Fungsi | Skenario Uji (Positif & Negatif) | Hasil yang Diharapkan | Status |
|---|---|---|---|---|
| **UT-04** | Validator Auth (`auth.schema`) | Uji registrasi/ubah password dengan `< 12` karakter vs `>= 12` karakter, serta email format tidak valid. | Input `< 12` karakter dan email invalid ditolak Joi (`400 Bad Request`); input valid lolos. | `[✅]` |
| **UT-05** | Validator Pembayaran (`pembayaran.schema`) | Uji `sesi_ids: []`, `sesi_ids` duplikat, dan metode selain `Transfer`/`Cash`. | Payload kosong/invalid ditolak Joi; array `sesi_ids` valid dengan `Transfer`/`Cash` lolos. | `[✅]` |
| **UT-06** | Kalkulasi Nominal Server | Hitung ulang total pembayaran dari daftar `sesi.tarif_dipakai` tanpa mengandalkan input nominal dari client. | Nominal selalu sama dengan `Σ tarif_dipakai` sesi terpilih. | `[✅]` |

### 2.2 AI Service (`src/guru_privat_ai_service/main.py`)
| ID | Unit / Fungsi | Skenario Uji (Positif & Negatif) | Hasil yang Diharapkan | Status |
|---|---|---|---|---|
| **UT-07** | `FeeRequest.validate_combination` | Uji kombinasi invalid: `Calistung + 90 mnt`, `Mapel + 30 mnt`, `Tempat + jarak_km: 5.0`, `Rumah + jarak_km: 0.0`. | Setiap kombinasi invalid melempar `ValueError` (diterjemahkan FastAPI menjadi HTTP `422`) dengan pesan bahasa Indonesia. | `[✅]` |
| **UT-08** | `_fee_bounds_and_explanation` | Uji pembulatan kelipatan Rp 5.000 & batas tarif untuk `Tempat` (Rp 15.000), `Rumah <= 3.0 km` (Rp 15.000/20.000), dan `jarak_km > 14.0 km`. | Tarif selalu berada dalam rentang kebijakan; jarak `> 14.0 km` menyertakan catatan tambahan uang bensin. | `[✅]` |
| **UT-09** | `_compute_trends_and_fallback` & `_strip_markdown` | Uji perhitungan selisih `%` bulan lalu, selisih estimasi sesi, data `0` sesi, serta pembersihan karakter `**`, `__`, `#`. | Persentase tren akurat; output teks bersih tanpa simbol markdown. | `[✅]` |
| **UT-10** | `verify_api_key` | Uji `api_key = None`, `api_key` salah, dan `AI_API_SECRET` kosong di environment. | Mengembalikan `401` (kosong), `403` (salah), dan `500` (secret server belum diset). | `[✅]` |
