"""
Data Wrangling Pipeline — Asah Private Tutoring System (Capstone A26-CS295)
Input  : data_generated_v2/*.csv (delimiter ';', raw/dirty data)
Output : data_cleaned/*.csv (delimiter ',', UTF-8, standar & siap EDA/Dashboard/Model)
"""

import csv
import os
import re
from collections import Counter, defaultdict
from datetime import datetime

BASE_DIR = r"d:\LENOVO\Downloads\KAPSTONE DS"
IN_DIR = os.path.join(BASE_DIR, "data_generated_v2")
OUT_DIR = os.path.join(BASE_DIR, "data_cleaned")
os.makedirs(OUT_DIR, exist_ok=True)


def read_csv_auto(path):
    """Baca CSV dengan auto-detect delimiter (';' atau ',') dan encoding utf-8-sig."""
    with open(path, "r", encoding="utf-8-sig", newline="") as f:
        sample = f.read(2048)
        f.seek(0)
        delim = ";" if sample.count(";") >= sample.count(",") else ","
        reader = csv.DictReader(f, delimiter=delim)
        return list(reader)


def write_csv_clean(path, rows, fieldnames):
    """Simpan CSV bersih dengan delimiter ',' standar dan encoding utf-8-sig."""
    with open(path, "w", encoding="utf-8-sig", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(rows)
    print(f"  ✓ {os.path.basename(path):<26} -> {len(rows):>4} baris")


def parse_date_flex(val):
    """Parse tanggal dari berbagai format (DD/MM/YYYY, YYYY-MM-DD, DD-MM-YYYY) ke YYYY-MM-DD."""
    val = (val or "").strip()
    for fmt in ("%Y-%m-%d", "%d/%m/%Y", "%d-%m-%Y", "%Y/%m/%d"):
        try:
            return datetime.strptime(val, fmt).strftime("%Y-%m-%d")
        except ValueError:
            continue
    return ""


def clean_phone_id(val):
    """Standarisasi nomor HP Indonesia ke format 08xx-xxxx-xxxx (memperbaiki angka 0 depan yang hilang di Excel)."""
    digits = re.sub(r"\D", "", (val or "").strip())
    if not digits:
        return ""
    if digits.startswith("62"):
        digits = "0" + digits[2:]
    elif not digits.startswith("0"):
        # Excel sering menghilangkan angka 0 di depan nomor HP (mis. 87710433218 -> 087710433218)
        digits = "0" + digits
    if len(digits) >= 10:
        return f"{digits[:4]}-{digits[4:8]}-{digits[8:]}"
    return digits


def clean_address(addr):
    """Standarisasi penulisan alamat tanpa mengubah substansi lokasi."""
    raw = (addr or "").strip()
    if not raw:
        return "Alamat Belum Diisi", True

    # Normalisasi spasi dan tanda hubung
    s = re.sub(r"\s*-\s*", ", ", raw)
    s = re.sub(r"\s+", " ", s).strip(" ,")

    # Standarisasi singkatan jalan & RT/RW
    s = re.sub(r"\b(jalan|jln\.?|jl\.?)\s*", "Jl. ", s, flags=re.IGNORECASE)
    s = re.sub(r"\b(kecamatan|kec\.?)\s*", "Kec. ", s, flags=re.IGNORECASE)
    s = re.sub(r"\b(desa|ds\.?)\s*", "Desa ", s, flags=re.IGNORECASE)
    s = re.sub(r"\brt\.?\s*0*(\d+)\b", lambda m: f"RT {int(m.group(1)):03d}", s, flags=re.IGNORECASE)
    s = re.sub(r"\brw\.?\s*0*(\d+)\b", lambda m: f"RW {int(m.group(1)):03d}", s, flags=re.IGNORECASE)
    s = re.sub(r"\btegal\s*glagah\b", "Tegalglagah", s, flags=re.IGNORECASE)

    # Rapikan Title Case per kata tapi pertahankan RT/RW uppercase
    tokens = s.split(" ")
    cleaned_tokens = []
    for tok in tokens:
        up = tok.upper().rstrip(",")
        if up in ("RT", "RW"):
            cleaned_tokens.append(tok.upper())
        elif tok.startswith("(") or tok.endswith(")"):
            cleaned_tokens.append(tok.lower())
        else:
            cleaned_tokens.append(tok[:1].upper() + tok[1:].lower() if tok else "")
    s = " ".join(cleaned_tokens)
    s = re.sub(r"\s+,", ",", s)
    s = re.sub(r",\s*,+", ",", s)
    return s, False


def extract_desa_from_wilayah(wilayah):
    """Ambil nama desa utama dari kolom wilayah tutor."""
    first = (wilayah or "").split(",")[0].strip()
    return first.title()


def slot_waktu(jam_str):
    """Kategorikan jam mulai menjadi Pagi / Siang / Sore / Malam."""
    try:
        hour = int(jam_str.split(":")[0])
    except Exception:
        return "Tidak Diketahui"
    if hour < 12:
        return "Pagi"
    elif hour < 15:
        return "Siang"
    elif hour < 18:
        return "Sore"
    return "Malam"


def main():
    print("=" * 60)
    print("  DATA WRANGLING PIPELINE — GURU PRIVAT ASAH")
    print("=" * 60)

    # 1. Load raw data
    raw_tutor = read_csv_auto(os.path.join(IN_DIR, "tutor.csv"))
    raw_tarif = read_csv_auto(os.path.join(IN_DIR, "tarif.csv"))
    raw_siswa = read_csv_auto(os.path.join(IN_DIR, "siswa.csv"))
    raw_jadwal = read_csv_auto(os.path.join(IN_DIR, "jadwal.csv"))
    raw_sesi = read_csv_auto(os.path.join(IN_DIR, "sesi.csv"))
    raw_bayar = read_csv_auto(os.path.join(IN_DIR, "pembayaran.csv"))

    # 2. Clean TUTOR
    print("\n[1/6] Cleaning tutor.csv...")
    tutor_clean = []
    tutor_desa_map = {}
    hp_fixed = 0
    for r in raw_tutor:
        hp_raw = r["no_hp"].strip()
        hp_new = clean_phone_id(hp_raw)
        if not hp_raw.startswith("0"):
            hp_fixed += 1
        desa = extract_desa_from_wilayah(r["wilayah"])
        area = "Tegalglagah" if desa == "Tegalglagah" else "Luar"
        tutor_desa_map[r["tutor_id"].strip()] = (desa, area)
        tutor_clean.append({
            "tutor_id": r["tutor_id"].strip(),
            "nama_tutor": r["nama_tutor"].strip().title(),
            "nama_panggilan": r["nama_panggilan"].strip(),
            "desa": desa,
            "area": area,
            "wilayah": r["wilayah"].strip(),
            "no_hp": hp_new,
            "status": r["status"].strip().title(),
        })
    print(f"  - Nomor HP hilang angka '0' depan diperbaiki: {hp_fixed} baris")

    # 3. Clean TARIF
    print("\n[2/6] Cleaning tarif.csv...")
    tarif_clean = []
    for r in raw_tarif:
        tarif_clean.append({
            "tarif_id": r["tarif_id"].strip(),
            "jenis_les": r["jenis_les"].strip().title(),
            "lokasi_les": r["lokasi_les"].strip().title(),
            "area": r["area"].strip().title(),
            "harga_min": int(r["harga_min"]),
            "harga_max": int(r["harga_max"]),
            "durasi_menit": r["durasi_menit"].strip(),
        })

    # 4. Clean SISWA
    print("\n[3/6] Cleaning siswa.csv...")
    siswa_clean = []
    siswa_tarif_map = {}
    siswa_tutor_map = {}
    casing_fixed = 0
    status_fixed = 0
    alamat_missing_count = 0
    for r in raw_siswa:
        sid = r["siswa_id"].strip()
        tid = r["tutor_id"].strip()
        nama_raw = r["nama"].strip()
        nama_norm = " ".join(w.capitalize() for w in nama_raw.split())
        if nama_raw != nama_norm:
            casing_fixed += 1

        st_raw = r["status"].strip()
        st_norm = st_raw.capitalize()
        if st_raw != st_norm:
            status_fixed += 1

        addr_clean, is_missing = clean_address(r["alamat"])
        if is_missing:
            alamat_missing_count += 1

        desa, area = tutor_desa_map.get(tid, ("Tidak Diketahui", "Tidak Diketahui"))
        tarif_val = int(r["tarif"])
        siswa_tarif_map[sid] = tarif_val
        siswa_tutor_map[sid] = tid

        siswa_clean.append({
            "siswa_id": sid,
            "nama": nama_norm,
            "nama_panggilan": r["nama_panggilan"].strip().capitalize(),
            "is_nama_lengkap": len(nama_norm.split()) > 1,
            "alamat": addr_clean,
            "is_alamat_missing": is_missing,
            "desa": desa,
            "area": area,
            "jenis_les": r["jenis_les"].strip().title(),
            "lokasi_les": r["lokasi_les"].strip().title(),
            "tutor_id": tid,
            "tarif": tarif_val,
            "status": st_norm,
        })
    print(f"  - Casing nama diperbaiki: {casing_fixed} baris")
    print(f"  - Status inkonsisten distandarisasi: {status_fixed} baris")
    print(f"  - Alamat kosong ditandai ('Alamat Belum Diisi'): {alamat_missing_count} baris")

    # 5. Clean JADWAL
    print("\n[4/6] Cleaning jadwal.csv...")
    jadwal_clean = []
    for r in raw_jadwal:
        jam = r["jam_mulai"].strip()
        aktif_bool = r["aktif"].strip().upper() == "TRUE"
        jadwal_clean.append({
            "jadwal_id": r["jadwal_id"].strip(),
            "tutor_id": r["tutor_id"].strip(),
            "siswa_id": r["siswa_id"].strip(),
            "hari": r["hari"].strip().title(),
            "jam_mulai": jam,
            "slot_waktu": slot_waktu(jam),
            "tipe_sesi": r["tipe_sesi"].strip().title(),
            "aktif": aktif_bool,
        })

    # 6. Clean SESI
    print("\n[5/6] Cleaning sesi.csv...")
    sesi_clean = []
    catatan_map = {
        "ijin": "Izin",
        "izin": "Izin",
        "sakit": "Izin sakit",
        "libur": "Libur",
        "hadir": "Hadir",
        "ok": "Hadir",
    }
    hadir_estimasi = defaultdict(int)  # (siswa_id, tahun_bulan) -> total estimasi tarif
    hadir_count = defaultdict(int)
    for r in raw_sesi:
        tgl = parse_date_flex(r["tanggal"])
        dt = datetime.strptime(tgl, "%Y-%m-%d")
        tahun_bulan = dt.strftime("%Y-%m")
        minggu_ke = dt.isocalendar()[1]
        status = r["status"].strip().title()
        tarif_val = int(r["tarif_dipakai"])
        cat_raw = r["catatan"].strip()
        cat_clean = catatan_map.get(cat_raw.lower(), cat_raw)

        sid = r["siswa_id"].strip()
        if status == "Hadir":
            hadir_estimasi[(sid, tahun_bulan)] += tarif_val
            hadir_count[(sid, tahun_bulan)] += 1

        sesi_clean.append({
            "sesi_id": r["sesi_id"].strip(),
            "jadwal_id": r["jadwal_id"].strip(),
            "siswa_id": sid,
            "tutor_id": r["tutor_id"].strip(),
            "tanggal": tgl,
            "tahun_bulan": tahun_bulan,
            "minggu_iso": minggu_ke,
            "status": status,
            "tarif_dipakai": tarif_val,
            "catatan": cat_clean,
        })

    # 7. Clean PEMBAYARAN & Deteksi Anomali
    print("\n[6/6] Cleaning pembayaran.csv & deteksi anomali...")
    pembayaran_clean = []
    anomali_rows = []
    seen_payments = set()
    dup_removed = 0
    aktual_per_bulan = defaultdict(int)

    for r in raw_bayar:
        bid = r["bayar_id"].strip()
        sid = r["siswa_id"].strip()
        periode = r["periode"].strip().title()
        nominal = int(r["nominal"])
        tgl = parse_date_flex(r["tanggal_bayar"])
        dt = datetime.strptime(tgl, "%Y-%m-%d")
        tahun_bulan = dt.strftime("%Y-%m")

        channel_raw = r["metode"].strip()
        if channel_raw.lower() == "cash":
            metode_kat = "Cash"
            channel = "Cash"
        elif channel_raw.lower() == "transfer":
            metode_kat = "Transfer"
            channel = "Transfer Bank"
        else:
            metode_kat = "Transfer"
            channel = channel_raw.upper() if channel_raw.upper() in ("BCA", "BRI", "OVO") else channel_raw.title()

        cat_raw = r["catatan"].strip()
        sig = (sid, periode, nominal, tgl)
        is_dup = ("DUPLIKAT" in cat_raw.upper()) or (sig in seen_payments)

        if is_dup:
            dup_removed += 1
            anomali_rows.append({
                "jenis_anomali": "Duplikat Pembayaran",
                "bayar_id": bid,
                "siswa_id": sid,
                "tutor_id": siswa_tutor_map.get(sid, ""),
                "tahun_bulan": tahun_bulan,
                "nominal_aktual": nominal,
                "estimasi_tagihan": hadir_estimasi.get((sid, tahun_bulan), 0),
                "selisih": nominal,
                "keterangan": f"Duplikat transaksi pada {tgl} ({channel})",
            })
            continue

        seen_payments.add(sig)
        aktual_per_bulan[(sid, tahun_bulan)] += nominal

        pembayaran_clean.append({
            "bayar_id": bid,
            "siswa_id": sid,
            "periode": periode,
            "nominal": nominal,
            "tanggal_bayar": tgl,
            "tahun_bulan": tahun_bulan,
            "metode_kategori": metode_kat,
            "channel_bayar": channel,
            "dicatat_oleh": r["dicatat_oleh"].strip(),
            "catatan": cat_raw,
        })

    # Cek selisih tagihan (underpay / overpay / belum bayar)
    all_keys = set(hadir_estimasi.keys()) | set(aktual_per_bulan.keys())
    underpay_cnt = 0
    overpay_cnt = 0
    for sid, tb in sorted(all_keys):
        est = hadir_estimasi.get((sid, tb), 0)
        akt = aktual_per_bulan.get((sid, tb), 0)
        diff = akt - est
        if diff < 0:
            underpay_cnt += 1
            anomali_rows.append({
                "jenis_anomali": "Kurang Bayar (Underpay)" if akt > 0 else "Belum Bayar",
                "bayar_id": "-",
                "siswa_id": sid,
                "tutor_id": siswa_tutor_map.get(sid, ""),
                "tahun_bulan": tb,
                "nominal_aktual": akt,
                "estimasi_tagihan": est,
                "selisih": diff,
                "keterangan": f"Kurang Rp {abs(diff):,} dari estimasi {hadir_count.get((sid, tb), 0)} sesi Hadir",
            })
        elif diff > 0:
            overpay_cnt += 1
            anomali_rows.append({
                "jenis_anomali": "Lebih Bayar (Overpay)",
                "bayar_id": "-",
                "siswa_id": sid,
                "tutor_id": siswa_tutor_map.get(sid, ""),
                "tahun_bulan": tb,
                "nominal_aktual": akt,
                "estimasi_tagihan": est,
                "selisih": diff,
                "keterangan": f"Lebih Rp {diff:,} dari estimasi {hadir_count.get((sid, tb), 0)} sesi Hadir",
            })

    print(f"  - Duplikat pembayaran dihapus dari tabel bersih: {dup_removed} baris")
    print(f"  - Anomali selisih tagihan terdeteksi: {underpay_cnt} kurang/belum bayar, {overpay_cnt} lebih bayar")

    # 8. Export all cleaned CSVs
    print("\n📦 Menyimpan dataset bersih ke data_cleaned/...")
    write_csv_clean(
        os.path.join(OUT_DIR, "tutor_clean.csv"),
        tutor_clean,
        ["tutor_id", "nama_tutor", "nama_panggilan", "desa", "area", "wilayah", "no_hp", "status"],
    )
    write_csv_clean(
        os.path.join(OUT_DIR, "tarif_clean.csv"),
        tarif_clean,
        ["tarif_id", "jenis_les", "lokasi_les", "area", "harga_min", "harga_max", "durasi_menit"],
    )
    write_csv_clean(
        os.path.join(OUT_DIR, "siswa_clean.csv"),
        siswa_clean,
        ["siswa_id", "nama", "nama_panggilan", "is_nama_lengkap", "alamat", "is_alamat_missing",
         "desa", "area", "jenis_les", "lokasi_les", "tutor_id", "tarif", "status"],
    )
    write_csv_clean(
        os.path.join(OUT_DIR, "jadwal_clean.csv"),
        jadwal_clean,
        ["jadwal_id", "tutor_id", "siswa_id", "hari", "jam_mulai", "slot_waktu", "tipe_sesi", "aktif"],
    )
    write_csv_clean(
        os.path.join(OUT_DIR, "sesi_clean.csv"),
        sesi_clean,
        ["sesi_id", "jadwal_id", "siswa_id", "tutor_id", "tanggal", "tahun_bulan",
         "minggu_iso", "status", "tarif_dipakai", "catatan"],
    )
    write_csv_clean(
        os.path.join(OUT_DIR, "pembayaran_clean.csv"),
        pembayaran_clean,
        ["bayar_id", "siswa_id", "periode", "nominal", "tanggal_bayar", "tahun_bulan",
         "metode_kategori", "channel_bayar", "dicatat_oleh", "catatan"],
    )
    write_csv_clean(
        os.path.join(OUT_DIR, "pembayaran_anomali.csv"),
        anomali_rows,
        ["jenis_anomali", "bayar_id", "siswa_id", "tutor_id", "tahun_bulan",
         "nominal_aktual", "estimasi_tagihan", "selisih", "keterangan"],
    )
    print("\n✅ Data wrangling selesai!")


if __name__ == "__main__":
    main()
