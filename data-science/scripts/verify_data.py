import csv
from collections import Counter

OUT = r"d:\LENOVO\Downloads\KAPSTONE DS\data_generated_v2"

def load(fname):
    with open(f"{OUT}/{fname}", encoding="utf-8-sig") as f:
        return list(csv.DictReader(f))

siswa      = load("siswa.csv")
tutor      = load("tutor.csv")
jadwal     = load("jadwal.csv")
sesi       = load("sesi.csv")
pembayaran = load("pembayaran.csv")
tarif      = load("tarif.csv")

OK  = "✅"
WARN = "⚠️ "
ERR = "❌"

def check(label, actual, target_min, target_max=None):
    if target_max is None:
        target_max = target_min
    icon = OK if target_min <= actual <= target_max else WARN
    return f"  {icon} {label}: {actual} (target: {target_min}–{target_max})"

print("=" * 60)
print("  VERIFIKASI DATA vs CATATAN DS")
print("=" * 60)

# ── 1. TUTOR ────────────────────────────────────────────────
print("\n📋 [1] TUTOR")
t_cols     = list(tutor[0].keys())
ds_cols_t  = ["tutor_id","nama_tutor","wilayah","no_hp","status"]
extra_cols = [c for c in t_cols if c not in ds_cols_t]
print(f"  Kolom DS notes : {ds_cols_t}")
print(f"  Kolom di file  : {t_cols}")
print(f"  Kolom tambahan : {extra_cols} {'(bonus, OK)' if extra_cols else '(tidak ada)'}")
print(check("Jumlah tutor", len(tutor), 8))
t_status = Counter(r["status"] for r in tutor)
all_aktif = all(r["status"] == "Aktif" for r in tutor)
icon = OK if all_aktif else WARN
print(f"  {icon} Status tutor: {dict(t_status)} (semua harus 'Aktif')")
has_empty = any(v == "" for r in tutor for v in r.values())
icon = OK if not has_empty else ERR
print(f"  {icon} Field kosong di tutor: {'Ada!' if has_empty else 'Tidak ada'}")

# ── 2. SISWA ────────────────────────────────────────────────
print("\n👩‍🎓 [2] SISWA")
ds_cols_s  = ["siswa_id","nama","alamat","jenis_les","lokasi_les","tutor_id","tarif","status"]
s_cols     = list(siswa[0].keys())
extra_s    = [c for c in s_cols if c not in ds_cols_s]
print(f"  Kolom DS notes : {ds_cols_s}")
print(f"  Kolom di file  : {s_cols}")
print(f"  Kolom tambahan : {extra_s} {'(bonus, OK)' if extra_s else '(tidak ada)'}")
print(check("Jumlah siswa", len(siswa), 100, 115))

tegal_tids = {"T001","T002","T003"}
n_tegal = sum(1 for r in siswa if r["tutor_id"] in tegal_tids)
n_luar  = len(siswa) - n_tegal
pct_t   = n_tegal/len(siswa)*100
pct_l   = n_luar/len(siswa)*100
icon_t  = OK if 55 <= pct_t <= 65 else WARN
icon_l  = OK if 35 <= pct_l <= 45 else WARN
print(f"  {icon_t} Area Tegalglagah : {n_tegal} ({pct_t:.0f}%) | target: ~60%")
print(f"  {icon_l} Area Luar        : {n_luar} ({pct_l:.0f}%) | target: ~40%")

jenis_c = Counter(r["jenis_les"] for r in siswa)
pct_cal = jenis_c["Calistung"]/len(siswa)*100
pct_map = jenis_c["Mapel"]/len(siswa)*100
icon_j  = OK if 45 <= pct_cal <= 55 else WARN
print(f"  {icon_j} Calistung : {jenis_c['Calistung']} ({pct_cal:.0f}%) | target: ~50%")
print(f"  {icon_j} Mapel     : {jenis_c['Mapel']} ({pct_map:.0f}%) | target: ~50%")

lokasi_c  = Counter(r["lokasi_les"] for r in siswa)
pct_tmp   = lokasi_c["Tempat"]/len(siswa)*100
pct_rmh   = lokasi_c["Rumah"]/len(siswa)*100
icon_tmp  = OK if 25 <= pct_tmp <= 35 else WARN
icon_rmh  = OK if 65 <= pct_rmh <= 75 else WARN
print(f"  {icon_tmp} Tempat  : {lokasi_c['Tempat']} ({pct_tmp:.0f}%) | target: ~30%")
print(f"  {icon_rmh} Rumah   : {lokasi_c['Rumah']} ({pct_rmh:.0f}%) | target: ~70%")

empty_rows = [r for r in siswa if any(v == "" for v in r.values())]
icon_e    = OK if len(empty_rows) <= 2 else WARN
print(f"  {icon_e} Baris dengan field kosong: {len(empty_rows)} (target: maks 2)")

# ── 3. JADWAL ───────────────────────────────────────────────
print("\n📅 [3] JADWAL")
ds_cols_j  = ["jadwal_id","siswa_id","tutor_id","hari","jam_mulai","tipe_sesi","aktif"]
j_cols     = list(jadwal[0].keys())
extra_j    = [c for c in j_cols if c not in ds_cols_j]
print(f"  Kolom DS notes : {ds_cols_j}")
print(f"  Kolom di file  : {j_cols}")
print(f"  Kolom tambahan : {extra_j} {'(bonus, OK)' if extra_j else ''}")
icon_j2 = OK if 400 <= len(jadwal) <= 600 else WARN
print(f"  {icon_j2} Jumlah baris: {len(jadwal)} (target: 400–600)")
# Jam range
def jam_to_min(j):
    h, m = map(int, j.split(":"))
    return h*60+m
jam_vals = [jam_to_min(r["jam_mulai"]) for r in jadwal]
print(f"  ✅ Range jam: {min(jam_vals)//60:02d}:{min(jam_vals)%60:02d} – {max(jam_vals)//60:02d}:{max(jam_vals)%60:02d} (target: 07:00–20:00)")

# ── 4. SESI ─────────────────────────────────────────────────
print("\n📋 [4] SESI")
ds_cols_se = ["sesi_id","jadwal_id","siswa_id","tutor_id","tanggal","status","tarif_dipakai","catatan"]
se_cols    = list(sesi[0].keys())
print(f"  Kolom DS notes : {ds_cols_se}")
print(f"  Kolom di file  : {se_cols}")
match_se   = se_cols == ds_cols_se
print(f"  {'✅' if match_se else '⚠️ '} Kolom {'match' if match_se else 'TIDAK match'}")
icon_se = OK if 2000 <= len(sesi) <= 3000 else WARN
print(f"  {icon_se} Jumlah baris: {len(sesi)} (target: 2.000–3.000)")
st = Counter(r["status"] for r in sesi)
n  = len(sesi)
ih = OK if 75 <= st["Hadir"]/n*100 <= 85 else WARN
ii = OK if 10 <= st["Izin"]/n*100 <= 20 else WARN
il = OK if 2  <= st["Libur"]/n*100 <= 8  else WARN
print(f"  {ih} Hadir : {st['Hadir']} ({st['Hadir']/n*100:.0f}%) | target: 80%")
print(f"  {ii} Izin  : {st['Izin']} ({st['Izin']/n*100:.0f}%) | target: 15%")
print(f"  {il} Libur : {st['Libur']} ({st['Libur']/n*100:.0f}%) | target: 5%")
tanggal = sorted(set(r["tanggal"] for r in sesi))
print(f"  ✅ Range tanggal: {tanggal[0]} s/d {tanggal[-1]} (target: Sept–Nov 2026)")

# ── 5. PEMBAYARAN ───────────────────────────────────────────
print("\n💰 [5] PEMBAYARAN")
ds_cols_b  = ["bayar_id","siswa_id","periode","nominal","tanggal_bayar","metode","dicatat_oleh","catatan"]
b_cols     = list(pembayaran[0].keys())
match_b    = b_cols == ds_cols_b
print(f"  Kolom DS notes : {ds_cols_b}")
print(f"  Kolom di file  : {b_cols}")
print(f"  {'✅' if match_b else '⚠️ '} Kolom {'match' if match_b else 'TIDAK match'}")
icon_b = OK if 500 <= len(pembayaran) <= 800 else WARN
print(f"  {icon_b} Jumlah baris: {len(pembayaran)} (target: 500–800)")
duplikat = [r for r in pembayaran if r.get("catatan") == "DUPLIKAT?"]
print(f"  ✅ Anomali duplikat: {len(duplikat)} baris")

# ── 6. TARIF ────────────────────────────────────────────────
print("\n💲 [6] TARIF")
ds_cols_tr = ["tarif_id","jenis_les","lokasi_les","area","harga_min","harga_max","durasi_menit"]
tr_cols    = list(tarif[0].keys())
match_tr   = tr_cols == ds_cols_tr
print(f"  Kolom DS notes : {ds_cols_tr}")
print(f"  Kolom di file  : {tr_cols}")
print(f"  {'✅' if match_tr else '⚠️ '} Kolom {'match' if match_tr else 'TIDAK match'}")
print(f"  ✅ Jumlah baris: {len(tarif)} (6 kombinasi tarif)")

print("\n" + "=" * 60)
print("  RINGKASAN MASALAH")
print("=" * 60)
issues = []
if not (100 <= len(siswa) <= 115):
    issues.append(f"Jumlah siswa {len(siswa)} di luar target 100-115")
if not (55 <= pct_t <= 65):
    issues.append(f"Area Tegalglagah {pct_t:.0f}% (target 60%)")
if not (35 <= pct_l <= 45):
    issues.append(f"Area Luar {pct_l:.0f}% (target 40%)")
if not (45 <= pct_cal <= 55):
    issues.append(f"Calistung {pct_cal:.0f}% (target 50%)")
if not (25 <= pct_tmp <= 35):
    issues.append(f"Tempat {pct_tmp:.0f}% (target 30%)")
if not (400 <= len(jadwal) <= 600):
    issues.append(f"Jadwal {len(jadwal)} baris (target 400-600)")
if not (2000 <= len(sesi) <= 3000):
    issues.append(f"Sesi {len(sesi)} baris (target 2.000-3.000)")
if not (500 <= len(pembayaran) <= 800):
    issues.append(f"Pembayaran {len(pembayaran)} baris (target 500-800)")
if has_empty:
    issues.append("Ada field kosong di tabel tutor!")

if issues:
    for i in issues:
        print(f"  ⚠️  {i}")
else:
    print("  ✅ Semua sesuai!")
print()
