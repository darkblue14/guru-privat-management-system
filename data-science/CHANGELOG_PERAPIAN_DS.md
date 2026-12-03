# 📝 Dokumentasi Perubahan & Perapian — Tim Data Science

Dokumen ini mencatat seluruh perubahan yang dilakukan untuk melengkapi *deliverable* Tim Data Science sesuai PRD & Tech Stack Capstone (`A26-CS295`) serta memastikan *reproducibility* lokal maupun Google Colab.

---

## Ringkasan File yang Diubah / Ditambahkan

| No | File | Jenis Perubahan | Ringkasan |
|---|---|---|---|
| 1 | `data-science/requirements.txt` | Diubah | Menambahkan dependensi modeling (`numpy`, `scikit-learn`, `joblib`) agar sesuai dengan seluruh notebook. |
| 2 | `data-science/README.md` | Diubah | Memperbarui struktur folder (menambahkan `3_data_prep_and_modeling.ipynb` & `models/`, menghapus referensi `scripts/generate_data.py` yang tidak ada) serta menambahkan ringkasan Modeling Smart Fee Estimator. |
| 3 | `data-science/notebooks/3_data_prep_and_modeling.ipynb` | Diubah | Mendukung eksekusi **lokal & Colab otomatis**, merapikan heading & memperbaiki typo (`ji` → `Uji`), menyimpan split ke folder repo, dan menambahkan sel ekspor model `.joblib` + metadata `.json`. |
| 4 | `data-science/data/cleaned/train_smart_fee.csv` | Baru (Generated) | Dataset latih (`124` baris, `80%`, stratified `area + jenis_les`) untuk Tim AI Engineer. |
| 5 | `data-science/data/cleaned/test_smart_fee.csv` | Baru (Generated) | Dataset uji (`31` baris, `20%`) bebas *data leakage* untuk evaluasi model. |
| 6 | `data-science/models/smart_fee_estimator.joblib` | Baru (Generated) | Pipeline model terbaik hasil training (`Random Forest` Baseline 3 Fitur, `MAE = Rp 1.347`, `RMSE = Rp 3.113`, `R² = 0.8176`). |
| 7 | `data-science/models/smart_fee_metadata.json` | Baru (Generated) | Metadata model (nama model, metrik evaluasi, daftar fitur `jenis_les`, `lokasi_les`, `area`, serta catatan penyelarasan dengan kontrak API PRD `POST /predict-fee`). |
| 8 | `Data_Dictionary_Guru_Privat.md` (root) | Dihapus | Menghapus file duplikat (100% identik dengan `data-science/DATA_DICTIONARY.md`) agar sumber acuan tunggal hanya di `data-science/DATA_DICTIONARY.md`. |

---

## Detail Perubahan per File

### 1. `data-science/requirements.txt`
- **Sebelumnya:** Hanya berisi `pandas`, `matplotlib`, `seaborn`, `openpyxl`, `jupyter`.
- **Sesudahnya:** Ditambahkan `numpy>=1.24.0`, `scikit-learn>=1.3.0`, dan `joblib>=1.3.0` agar notebook `3_data_prep_and_modeling.ipynb` bisa dijalankan tanpa error *missing module*.

### 2. `data-science/README.md`
- Menghapus entri `scripts/generate_data.py` dari pohon folder karena file tersebut tidak ada di repositori.
- Menambahkan `notebooks/3_data_prep_and_modeling.ipynb` dan folder `models/` pada struktur folder.
- Menambahkan bagian **Ringkasan Modeling Smart Fee Estimator** yang merangkum strategi *anti data leakage*, perbandingan model, serta file output untuk Tim AI Engineer.

### 3. `data-science/notebooks/3_data_prep_and_modeling.ipynb`
- **Cell 1 (Loader Data):** Diubah menjadi *dual-mode* — otomatis membaca CSV dari `../data/cleaned/` jika dijalankan secara lokal di repositori, dan tetap fallback ke Google Drive jika dijalankan di Google Colab.
- **Cell 2, 4, 6, 8 (Markdown Headings):** Diseragamkan dengan penomoran `## 1.` s/d `## 4.` serta memperbaiki typo `"ji Prediksi Skenario Baru"` → `"## 4. Uji Prediksi Skenario Baru (Simulasi /predict-fee)"`.
- **Cell 3 (Export Train/Test Split):** Menghapus hardcode path `/content/drive/MyDrive/...` agar otomatis mengikuti `OUT_DIR` (lokal atau Colab).
- **Cell 10 & 11 (Baru — Ekspor Model & Metadata):** Menambahkan sel ekspor `joblib.dump(best_pipe, ...)` ke `data-science/models/smart_fee_estimator.joblib` beserta `smart_fee_metadata.json` yang mencatat keselarasan fitur dengan kontrak API PRD (`wilayah`, `durasi_menit`, `jarak_km`).

---

## Hasil Verifikasi Eksekusi Lokal

Seluruh sel kode pada `3_data_prep_and_modeling.ipynb` telah diuji eksekusi secara lokal (`pandas 2.2.3`, `scikit-learn 1.9.0`, `joblib 1.5.3`) dengan hasil sukses tanpa error:
- **Dataset terbaca:** `155` siswa & `6` aturan tarif.
- **Split:** `124` baris train (`80%`) & `31` baris test (`20%`), proporsi area identik (`67,7%` Tegalglagah, `32,3%` Luar).
- **Model Terbaik:** `Random Forest (A. Baseline — 3 Fitur)` dengan `MAE = Rp 1.347`, `RMSE = Rp 3.113`, `R² = 0.8176`.
- **Simulasi Prediksi:**
  - Calistung · Tempat · Tegalglagah → `Rp 15.000`
  - Mapel · Rumah · Tegalglagah → `Rp 20.000`
  - Mapel · Rumah · Luar (Slatri) → `Rp 36.700`

---

## Catatan Koordinasi Lanjutan
1. **Seeding CSV ke `backend/data/`:** Diserahkan ke koordinasi bersama Tim Full-Stack (lihat `LAPORAN_REVISI_DS_KE_FULLSTACK.md`) agar nama file (`*_clean.csv`) dan kolom `nama_tutor` → `nama` selaras dengan `backend/prisma/seed.js`.

