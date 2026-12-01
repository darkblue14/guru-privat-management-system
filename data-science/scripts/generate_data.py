"""
Generate Dirty but Realistic Data for Asah Private Tutoring System
Based on: Catatan DS Guru Private.docx + real schedule from Nellam

Ketentuan:
- Total siswa ~100-115
- Tutor table: bersih (tidak ada field kosong, format rapi)
- Siswa table: dirty (format alamat beda-beda, nama casing variatif)
  → Hanya 2 baris siswa yang boleh ada field kosong (alamat)
- Status, nama tutor: konsisten
"""

import csv
import random
import os
from datetime import date, timedelta
from collections import defaultdict

random.seed(42)
OUT = r"d:\LENOVO\Downloads\KAPSTONE DS\data_generated_v2"
os.makedirs(OUT, exist_ok=True)

def w(path, rows, header):
    with open(path, "w", newline="", encoding="utf-8-sig") as f:
        writer = csv.writer(f)
        writer.writerow(header)
        writer.writerows(rows)
    print(f"  ✓ {os.path.basename(path)} ({len(rows)} rows)")

# ─────────────────────────────────────────────────────────────
# ADDRESS GENERATORS (dirty, varied format)
# ─────────────────────────────────────────────────────────────
def dirty_addr_tegalglagah():
    streets = [
        "Jl. Ahmad Yani", "Jl. Ahmad yani", "jl ahmad yani", "Jl.Ahmad Yani",
        "Jalan Ahmad Yani", "jl. A.Yani", "Jl Merdeka", "Jl. merdeka",
        "Jalan Merdeka", "Jl. Pemuda", "jl pemuda", "Jln Pemuda",
        "Jl. Kyai Saleh", "Jl Kyai Saleh", "jl kyai saleh", "Jl. K. Saleh",
        "Jl. Raya Tegalglagah", "jl raya tegalglagah", "Jln. Raya Tegalglagah",
    ]
    rt_num = str(random.randint(1, 10)).zfill(random.choice([1, 2, 3]))
    rw_num = str(random.randint(1, 5)).zfill(random.choice([1, 2, 3]))
    rt_fmts = [f"RT {rt_num}", f"Rt.{rt_num}", f"rt {rt_num}", f"RT{rt_num}", f"RT. {rt_num}", ""]
    rw_fmts = [f"RW {rw_num}", f"Rw.{rw_num}", f"rw {rw_num}", f"RW{rw_num}", f"RW. {rw_num}", ""]
    desa_fmts = ["Tegalglagah", "tegalglagah", "Tegal Glagah", "Desa Tegalglagah", ""]
    kec_fmts  = ["", ", Kec. Bulakamba", ", kec bulakamba", ""]

    rt = random.choice(rt_fmts)
    rw = random.choice(rw_fmts)
    parts = [random.choice(streets)]
    if rt and random.random() > 0.2:
        parts.append(rt)
    if rw and random.random() > 0.2:
        parts.append(rw)
    if random.random() > 0.35:
        parts.append(random.choice(desa_fmts))
    sep  = random.choice([", ", " ", " - "])
    addr = sep.join(p for p in parts if p)
    addr += random.choice(kec_fmts)
    if random.random() < 0.08:
        addr = addr + " (depan masjid)"
    return addr

def dirty_addr_luar(desa):
    streets_map = {
        "Slatri":       ["Jl. Kenangan", "jl kenangan", "Jalan Kenangan", "Jl.Kenangan", "Jl. Raya Slatri"],
        "Petunjungan":  ["Jl. Raya Petunjungan", "jl petunjungan", "Jalan Petunjungan", "Jl Petunjungan"],
        "Sitanggal":    ["Jl. Raya Sitanggal", "jl sitanggal", "Jl Sitanggal", "Jalan Sitanggal"],
        "Jagalempeni":  ["Jl. Raya Jagalempeni", "jl jagalempeni", "Jln Jagalempeni", "Jalan Jagalempeni"],
        "Karangsari":   ["Jl. Karangsari", "jl karangsari", "Jalan Karangsari", "Jl. Raya Karangsari"],
    }
    rt_num = str(random.randint(1, 12)).zfill(random.choice([1, 2, 3]))
    rw_num = str(random.randint(1, 6)).zfill(random.choice([1, 2, 3]))
    rt = random.choice([f"RT {rt_num}", f"Rt.{rt_num}", f"rt {rt_num}", f"RT{rt_num}", ""])
    rw = random.choice([f"RW {rw_num}", f"Rw.{rw_num}", f"rw {rw_num}", f"RW{rw_num}", ""])
    parts = [random.choice(streets_map.get(desa, ["Jl. Raya"]))]
    if rt and random.random() > 0.25:
        parts.append(rt)
    if rw and random.random() > 0.25:
        parts.append(rw)
    if random.random() > 0.4:
        parts.append(random.choice([desa, desa.lower(), f"Ds. {desa}", f"Desa {desa}"]))
    sep = random.choice([", ", " ", " - "])
    return sep.join(p for p in parts if p)

def dirty_phone():
    prefixes = ["0812","0813","0821","0822","0831","0832","0851","0852","0857","0858","0877","0878"]
    pref = random.choice(prefixes)
    num  = "".join([str(random.randint(0, 9)) for _ in range(8)])
    formats = [
        f"{pref}{num}",
        f"{pref}-{num[:4]}-{num[4:]}",
        f"{pref} {num[:4]} {num[4:]}",
        f"{pref}-{num[:3]}-{num[3:7]}-{num[7:]}",
    ]
    return random.choice(formats)

# ─────────────────────────────────────────────────────────────
# NAME GENERATORS
# ─────────────────────────────────────────────────────────────
MIDDLE_NAMES = [
    "Putra","Putri","Rahayu","Saputra","Saputri","Dwi","Tri","Nur","Al","Muhammad",
    "Budi","Eka","Sandy","Cahyo","Jaya","Setia","Maulana","Ramadan","Hidayat","Rizki",
    "Prayoga","Santoso","Budiman","Kurnia","Pratama","Utama","Perdana","Surya","Nugroho",
]
LAST_NAMES = [
    "Santoso","Wijaya","Sari","Rahayu","Kusuma","Prabowo","Nugroho","Hidayat","Susanto",
    "Wibowo","Setiawan","Gunawan","Firmansyah","Maulana","Hasanah","Utami","Lestari",
    "Ramadhan","Fauzi","Hakim","Putra","Putri","Saputra","Saputri","Anggraini",
    "Permatasari","Wardani","Sulistyo","Prasetyo","Budiman","Rohman","Asyhari",
    "Bachtiar","Zakaria","Ghazali","Nurdiana","Khusna","Faiqoh","Mufidah","Hamzah",
    "Sholeh","Hasan","Husein","Yusuf","Ibrahim","Ismail","Arifin","Mansur","Tamam",
]
MALE_NICKNAMES = {
    "farel","arsya","adrian","fahrie","agis","erno","nadif","gibran","danis","yusuf",
    "ibnu","habel","alfahrezi","epan","keanu","bastian","fahri","azril","alfa","nadhif",
    "danish","athala","syahdan","abel","aam","ardan","kiran","mikha","hafiz","azzam",
    "alif","tahfidz","keiran","arfa","zidan","singgang","ahtar","ega","nayef","shaka",
    "arhan","alip","darel","rama","rizal","rafi","bagas","faiz","aldi","rio","bayu",
    "farhan","fikri","dimas","reza","galih","wahyu","irfan","hendra","fauzan","lukman",
    "raihan","yudi","zaky","kevin","rofiq","budi","eko","joko","heri","slamet",
    "rohman","tamam","hamzah","firmansyah",
}

def gen_full_name(nickname):
    is_female = nickname.lower() not in MALE_NICKNAMES
    ln = random.choice(LAST_NAMES)
    mn = random.choice(MIDDLE_NAMES)
    style = random.randint(1, 5)
    if style == 1:
        name = f"{nickname} {ln}"
    elif style == 2:
        name = f"{nickname} {mn} {ln}"
    elif style == 3:
        name = f"{nickname} {mn} {random.choice(LAST_NAMES)}"
    elif style == 4:
        if not is_female:
            prefix = random.choice(["Muhammad", "M.", "Muh.", "Mohammad", ""])
            name = f"{prefix} {nickname} {ln}".strip()
        else:
            prefix = random.choice(["Siti", "Nur", "Nurul", ""])
            name = f"{prefix} {nickname} {ln}".strip()
    else:
        name = f"{nickname} {ln}"
    return name

def dirty_name(full_name, nickname):
    """Apply random dirty-ness to a full name"""
    r = random.random()
    if r < 0.07:
        return full_name.upper()          # ALL CAPS
    elif r < 0.11:
        return full_name.lower()          # all lowercase
    elif r < 0.13:
        return nickname                   # hanya nama panggilan
    return full_name                      # normal

# ─────────────────────────────────────────────────────────────
# 1. TUTOR — BERSIH, tidak ada field kosong, format rapi
# ─────────────────────────────────────────────────────────────
print("\n📋 Generating tutor data...")

tutor_raw = [
    ("T001","Miss Nellam","Nellam Rahayu Putri",   "Tegalglagah"),
    ("T002","Miss Lina",  "Lina Mardiana",          "Tegalglagah"),
    ("T003","Bunda Dewi", "Dewi Susilawati",         "Tegalglagah"),
    ("T004","Miss Naily", "Naily Fauziah",           "Slatri"),
    ("T005","Miss Izun",  "Izun Nurjanah",           "Petunjungan"),
    ("T006","Bunda Iim",  "Iim Fatimah",             "Sitanggal"),
    ("T007","Miss Susi",  "Susiana Wulandari",       "Jagalempeni"),
    ("T008","Miss Neni",  "Neni Ratnasari",          "Karangsari"),
]
# Alamat tutor: format standar (tidak dirty)
tutor_wilayah = {
    "T001": "Tegalglagah, Jl. Ahmad Yani RT 009 RW 001",
    "T002": "Tegalglagah, Jl. Pemuda RT 003 RW 002",
    "T003": "Tegalglagah, Jl. Merdeka RT 005 RW 003",
    "T004": "Slatri, Jl. Kenangan RT 008 RW 007",
    "T005": "Petunjungan, Jl. Raya Petunjungan RT 002 RW 001",
    "T006": "Sitanggal, Jl. Raya Sitanggal RT 006 RW 004",
    "T007": "Jagalempeni, Jl. Raya Jagalempeni RT 004 RW 002",
    "T008": "Karangsari, Jl. Karangsari RT 007 RW 003",
}
TUTOR_DESA = {
    "T001":"Tegalglagah","T002":"Tegalglagah","T003":"Tegalglagah",
    "T004":"Slatri","T005":"Petunjungan",
    "T006":"Sitanggal","T007":"Jagalempeni","T008":"Karangsari",
}

tutor_rows = []
for tid, panggilan, nama_full, _ in tutor_raw:
    hp = dirty_phone()
    # Tutor: semua field lengkap & konsisten
    tutor_rows.append([tid, nama_full, panggilan, tutor_wilayah[tid], hp, "Aktif"])

w(f"{OUT}/tutor.csv", tutor_rows,
  ["tutor_id","nama_tutor","nama_panggilan","wilayah","no_hp","status"])

# ─────────────────────────────────────────────────────────────
# 2. TARIF
# ─────────────────────────────────────────────────────────────
print("\n📋 Generating tarif data...")
tarif_rows = [
    ["TR001","Calistung","Tempat","Tegalglagah",15000,15000,"30-45"],
    ["TR002","Mapel",    "Tempat","Tegalglagah",15000,15000,"45-90"],
    ["TR003","Calistung","Rumah", "Tegalglagah",15000,15000,"30-45"],
    ["TR004","Mapel",    "Rumah", "Tegalglagah",20000,20000,"45-90"],
    ["TR005","Calistung","Rumah", "Luar",        20000,25000,"30-45"],
    ["TR006","Mapel",    "Rumah", "Luar",        25000,50000,"45-90"],
]
w(f"{OUT}/tarif.csv", tarif_rows,
  ["tarif_id","jenis_les","lokasi_les","area","harga_min","harga_max","durasi_menit"])

# ─────────────────────────────────────────────────────────────
# 3. SISWA
# ─────────────────────────────────────────────────────────────
print("\n📋 Generating siswa data...")

# Semua nama unik dari jadwal asli Nellam
nellam_nicknames_raw = [
    "Keysa","Farel","Arsya","Adrian","Husna","Fahrie","Agis","Naila","Asila","Erno",
    "Nadif","Gibran","Danis","Yusuf","Ibnu","Hafizah",
    "Afifah","Rama","Habel","Azrina","Alfahrezi","Kia","Nisa","Seryl",
    "Epan","Keanu","Bastian","Naura","Nesha","Fahri","Kinar","Moli","Azril","Diva",
    "Alfa","Nadhif","Danish","Athala","Aura","Shahia","Eca","Singgang","Fira","Ahtar",
    "Ega","Nayef","Abel","Ara","Aam","Naira","Aufa","Syahdan","Naynuff","Citra","Rizal",
    "Yesa","Ardan","Kiran","Mikha","Hafiz",
    "Azzam","Alifia","Azka","Alesya","Nadira","Alif","Zahra",
    "Tahfidz","Keiran","Arfa","Elsa","Mirza",
    "Sheila","Hasna","Alula","Dera","Zidan","Ersya","Cantik","Amira","Darel",
    "Shaka","Arhan","Resti","Alip",
]
# Deduplicate
seen = set()
unique_nicknames = []
for n in nellam_nicknames_raw:
    if n.lower() not in seen:
        seen.add(n.lower())
        unique_nicknames.append(n)
print(f"  Nellam unique students: {len(unique_nicknames)}")

siswa_rows = []
sid_map    = {}   # nickname.lower() → siswa_id
sid_counter = 1

# Tentukan 2 siswa yang akan punya alamat kosong (index acak dari Nellam's list)
empty_addr_indices = set(random.sample(range(len(unique_nicknames)), 2))

for i, nickname in enumerate(unique_nicknames):
    sid = f"S{sid_counter:03d}"
    sid_map[nickname.lower()] = sid
    full_name = gen_full_name(nickname)
    nama = dirty_name(full_name, nickname)

    # Alamat: 2 baris saja yang kosong
    if i in empty_addr_indices:
        addr = ""
    else:
        addr = dirty_addr_tegalglagah()
        # Kadang hanya nama desa (bukan kosong)
        if random.random() < 0.07:
            addr = random.choice(["Tegalglagah", "tegalglagah", "Tegal Glagah"])

    jenis  = random.choice(["Calistung","Calistung","Mapel","Mapel"])
    lokasi = random.choices(["Tempat","Rumah"], weights=[30,70])[0]
    tarif  = 15000 if jenis == "Calistung" else (20000 if lokasi == "Rumah" else 15000)

    # Nama dan status sedikit dirty (tapi bukan field yang kosong)
    status = random.choice(["Aktif","aktif","AKTIF","Aktif","Aktif"])
    siswa_rows.append([sid, nama, nickname, addr, jenis, lokasi, "T001", tarif, status])
    sid_counter += 1

# Extra siswa untuk T002–T008: sedikit saja supaya total ~110
# Nellam punya 85 → tambah ~25 untuk 7 tutor lainnya (~3-4 per tutor)
extra_names_per_tutor = {
    "T002": ["Rafi","Bagas","Aulia","Dian","Faiz","Wulan","Maya","Aldi","Rio","Vika"],
    "T003": ["Farhan","Fikri","Dimas","Reza","Galih","Nita","Lusi","Irfan","Hendra","Yani"],
    "T004": ["Fauzan","Lukman","Raihan","Novi","Anggi","Cindy","Rina","Nurul","Dafa","Zaky"],
    "T005": ["Hafidz","Aziz","Rofiq","Khusna","Mufidah","Faiqoh","Nurdiana","Wardani","Zaidan","Fabian"],
    "T006": ["Budi","Eko","Joko","Heri","Zulfa","Nihayah","Ririn","Desi","Slamet","Rohman"],
    "T007": ["Firmansyah","Kevin","Aldo","Aulia_J","Dian_J","Fitri_J","Wulan_J","Galih_J","Reza_J","Bagas_J"],
    "T008": ["Raihan_K","Yudi","Zaky_K","Nita_K","Lukman_K","Fauzan_K","Fikri_K","Dimas_K","Lusi_K","Yani_K"],
}

for tutor_id, extra_names in extra_names_per_tutor.items():
    desa = TUTOR_DESA[tutor_id]
    area = "Tegalglagah" if desa == "Tegalglagah" else "Luar"

    for nickname in extra_names:
        sid = f"S{sid_counter:03d}"
        nick_clean = nickname.split("_")[0]
        sid_map[nickname.lower()] = sid

        full_name = gen_full_name(nick_clean)
        nama = dirty_name(full_name, nick_clean)

        # Alamat — tidak ada yang kosong di extra students
        addr = dirty_addr_tegalglagah() if area == "Tegalglagah" else dirty_addr_luar(desa)
        if random.random() < 0.07:
            addr = desa  # hanya nama desa, bukan kosong

        jenis  = random.choice(["Calistung","Calistung","Mapel","Mapel"])
        lokasi = random.choices(["Tempat","Rumah"], weights=[30,70])[0]

        if area == "Tegalglagah":
            tarif = 15000 if jenis == "Calistung" else (20000 if lokasi == "Rumah" else 15000)
        else:
            tarif = random.choice([20000,25000]) if jenis == "Calistung" else random.choice([25000,30000,40000,50000])

        status = random.choice(["Aktif","aktif","AKTIF","Aktif","Aktif"])
        siswa_rows.append([sid, nama, nick_clean, addr, jenis, lokasi, tutor_id, tarif, status])
        sid_counter += 1

print(f"  Total siswa: {len(siswa_rows)}")
w(f"{OUT}/siswa.csv", siswa_rows,
  ["siswa_id","nama","nama_panggilan","alamat","jenis_les","lokasi_les","tutor_id","tarif","status"])

# ─────────────────────────────────────────────────────────────
# 4. JADWAL
# ─────────────────────────────────────────────────────────────
print("\n📋 Generating jadwal data...")

nellam_schedule_raw = [
    # SENIN
    ("Senin","Keysa","11:30"),("Senin","Farel","12:30"),("Senin","Arsya","13:15"),
    ("Senin","Adrian","14:00"),("Senin","Husna","15:00"),("Senin","Fahrie","16:00"),
    ("Senin","Agis","17:00"),("Senin","Naila","18:30"),("Senin","Asila","19:00"),
    ("Senin","Erno","19:30"),
    ("Senin","Nadif","07:15"),("Senin","Gibran","10:00"),("Senin","Danis","10:40"),
    ("Senin","Yusuf","13:30"),("Senin","Ibnu","15:00"),("Senin","Hafizah","15:30"),
    ("Senin","Afifah",None),("Senin","Rama",None),("Senin","Habel",None),
    ("Senin","Azrina",None),("Senin","Alfahrezi",None),
    ("Senin","Kia",None),("Senin","Nisa",None),("Senin","Seryl",None),
    # SELASA
    ("Selasa","Epan","10:30"),("Selasa","Keanu","11:30"),("Selasa","Bastian","12:00"),
    ("Selasa","Naura","12:30"),("Selasa","Afifah","13:00"),("Selasa","Nesha","14:00"),
    ("Selasa","Fahri","14:45"),("Selasa","Kinar","15:45"),("Selasa","Moli","16:30"),
    ("Selasa","Azril","18:30"),("Selasa","Naila","19:00"),("Selasa","Diva","19:30"),
    ("Selasa","Alfa",None),
    ("Selasa","Nadhif",None),("Selasa","Gibran",None),("Selasa","Danish",None),("Selasa","Athala",None),
    ("Selasa","Habel",None),("Selasa","Aura",None),("Selasa","Azrina",None),
    ("Selasa","Alfahrezi",None),("Selasa","Shahia",None),
    ("Selasa","Eca",None),("Selasa","Nisa",None),("Selasa","Seryl",None),
    ("Selasa","Singgang",None),("Selasa","Fira",None),("Selasa","Ahtar",None),
    ("Selasa","Ega",None),("Selasa","Nayef",None),
    # RABU
    ("Rabu","Epan","10:15"),("Rabu","Abel","11:00"),("Rabu","Keanu","12:00"),
    ("Rabu","Naura","12:30"),("Rabu","Bastian","13:00"),("Rabu","Ara","14:00"),
    ("Rabu","Nesha","14:45"),("Rabu","Aam","15:20"),("Rabu","Moli","16:00"),
    ("Rabu","Agis","17:00"),("Rabu","Naira","18:30"),("Rabu","Aufa","19:30"),
    ("Rabu","Nadhif",None),("Rabu","Syahdan",None),("Rabu","Danish",None),
    ("Rabu","Yusuf",None),("Rabu","Ibnu",None),
    ("Rabu","Afifah",None),("Rabu","Rama",None),("Rabu","Habel",None),("Rabu","Naynuff",None),
    ("Rabu","Kia",None),("Rabu","Nisa",None),("Rabu","Seryl",None),
    ("Rabu","Singgang",None),("Rabu","Fira",None),("Rabu","Ahtar",None),("Rabu","Arsya",None),
    ("Rabu","Citra",None),("Rabu","Rizal",None),
    # KAMIS
    ("Kamis","Keysa","10:30"),("Kamis","Aam","11:15"),("Kamis","Abel","12:00"),
    ("Kamis","Ara","13:00"),("Kamis","Yesa","14:00"),("Kamis","Agis","15:30"),
    ("Kamis","Kinar","16:15"),("Kamis","Ardan","17:00"),("Kamis","Naira","18:30"),
    ("Kamis","Aufa","19:30"),
    ("Kamis","Nadhif",None),("Kamis","Syahdan",None),("Kamis","Danish",None),("Kamis","Athala",None),
    ("Kamis","Naynuff",None),("Kamis","Seryl",None),("Kamis","Alfa",None),
    ("Kamis","Arsya",None),("Kamis","Kiran",None),("Kamis","Nayef",None),
    ("Kamis","Mikha",None),("Kamis","Hafiz",None),
    # JUMAT
    ("Jumat","Keysa","10:00"),("Jumat","Epan","10:30"),("Jumat","Azzam","11:00"),
    ("Jumat","Alifia","12:00"),("Jumat","Azka","13:00"),("Jumat","Yesa","14:00"),
    ("Jumat","Alesya","15:00"),("Jumat","Nadira","15:30"),("Jumat","Alif","16:00"),
    ("Jumat","Zahra","16:30"),("Jumat","Naira","18:30"),("Jumat","Diva","19:30"),
    ("Jumat","Tahfidz",None),("Jumat","Mikha",None),("Jumat","Keiran",None),
    ("Jumat","Arfa",None),("Jumat","Elsa",None),("Jumat","Singgang",None),
    ("Jumat","Citra",None),("Jumat","Rizal",None),("Jumat","Mirza",None),
    ("Jumat","Nadhif",None),("Jumat","Syahdan",None),("Jumat","Danish",None),
    ("Jumat","Yusuf",None),("Jumat","Ibnu",None),("Jumat","Hafizah",None),
    ("Jumat","Afifah",None),("Jumat","Rama",None),("Jumat","Habel",None),("Jumat","Azrina",None),
    ("Jumat","Eca",None),("Jumat","Nisa",None),("Jumat","Seryl",None),
    # SABTU
    ("Sabtu","Nadira","10:30"),("Sabtu","Sheila","11:00"),("Sabtu","Hasna","11:30"),
    ("Sabtu","Ara","12:15"),("Sabtu","Alula","13:00"),("Sabtu","Dera","13:30"),
    ("Sabtu","Adrian","14:00"),("Sabtu","Zidan","15:15"),("Sabtu","Kinar","16:15"),
    ("Sabtu","Ardan","17:00"),("Sabtu","Azzam","18:30"),("Sabtu","Azka","19:00"),
    ("Sabtu","Aura",None),("Sabtu","Azrina",None),("Sabtu","Shahia",None),
    ("Sabtu","Seryl",None),("Sabtu","Ersya",None),("Sabtu","Elsa",None),("Sabtu","Cantik",None),
    ("Sabtu","Citra",None),("Sabtu","Rizal",None),("Sabtu","Mirza",None),
    ("Sabtu","Amira",None),("Sabtu","Darel",None),
    # MINGGU
    ("Minggu","Shaka","08:00"),("Minggu","Alifia","08:30"),("Minggu","Husna","09:30"),
    ("Minggu","Arhan","10:30"),("Minggu","Resti","11:30"),("Minggu","Alula","12:00"),
    ("Minggu","Dera","12:30"),("Minggu","Alip","13:00"),("Minggu","Alesya","13:30"),
    ("Minggu","Adrian","14:00"),("Minggu","Azril","14:45"),("Minggu","Zidan","15:30"),
    ("Minggu","Farel","16:15"),("Minggu","Agis","16:45"),("Minggu","Arsya","17:15"),
    ("Minggu","Naira","18:30"),("Minggu","Diva","19:30"),
]

HARI_LIST = ["Senin","Selasa","Rabu","Kamis","Jumat","Sabtu","Minggu"]
jadwal_rows = []
jid_counter = 1
used_sched  = set()

for hari, nickname, jam in nellam_schedule_raw:
    key = (hari, nickname.lower())
    if key in used_sched:
        continue
    used_sched.add(key)

    sid = sid_map.get(nickname.lower())
    if not sid:
        # Siswa baru yang belum di-assign (muncul di jadwal tapi tidak di list siswa awal)
        sid = f"S{sid_counter:03d}"
        sid_map[nickname.lower()] = sid
        fn = gen_full_name(nickname)
        siswa_rows.append([sid, fn, nickname, dirty_addr_tegalglagah(),
                           random.choice(["Calistung","Mapel"]),
                           random.choice(["Tempat","Rumah"]), "T001", 15000, "Aktif"])
        sid_counter += 1

    if jam is None:
        h = random.randint(7, 19)
        m = random.choice([0, 15, 30, 45])
        jam = f"{h:02d}:{m:02d}"

    tipe  = random.choices(["Individual","Kelompok"], weights=[70,30])[0]
    aktif = random.choices(["True","False"], weights=[95,5])[0]
    jadwal_rows.append([f"J{jid_counter:03d}", "T001", sid, hari, jam, tipe, aktif])
    jid_counter += 1

# Jadwal untuk T002–T008
for tutor_id, extra_names in extra_names_per_tutor.items():
    t_sids = [sid_map.get(n.lower()) for n in extra_names if sid_map.get(n.lower())]
    for sid in t_sids:
        n_days = random.randint(2, 4)
        for hari in random.sample(HARI_LIST, n_days):
            h   = random.randint(7, 19)
            m   = random.choice([0, 15, 30, 45])
            jam = f"{h:02d}:{m:02d}"
            tipe  = random.choices(["Individual","Kelompok"], weights=[75,25])[0]
            aktif = random.choices(["True","False"], weights=[95,5])[0]
            jadwal_rows.append([f"J{jid_counter:03d}", tutor_id, sid, hari, jam, tipe, aktif])
            jid_counter += 1

# Re-save siswa (mungkin ada tambahan dari lookup jadwal)
w(f"{OUT}/siswa.csv", siswa_rows,
  ["siswa_id","nama","nama_panggilan","alamat","jenis_les","lokasi_les","tutor_id","tarif","status"])
w(f"{OUT}/jadwal.csv", jadwal_rows,
  ["jadwal_id","tutor_id","siswa_id","hari","jam_mulai","tipe_sesi","aktif"])

# ─────────────────────────────────────────────────────────────
# 5. JADWAL_PER_TUTOR (view)
# ─────────────────────────────────────────────────────────────
print("\n📋 Generating jadwal_per_tutor view...")
siswa_lookup = {row[0]: (row[2], row[1]) for row in siswa_rows}  # sid → (panggilan, nama)
tutor_lookup = {row[0]: row[2] for row in tutor_rows}            # tid → panggilan

jpt_rows = []
for row in jadwal_rows:
    jid, tid, sid, hari, jam, tipe, aktif = row
    t_name = tutor_lookup.get(tid, tid)
    s_nick, s_nama = siswa_lookup.get(sid, (sid, sid))
    jpt_rows.append([jid, tid, t_name, sid, s_nick, s_nama, hari, jam, tipe, aktif])

w(f"{OUT}/jadwal_per_tutor.csv", jpt_rows,
  ["jadwal_id","tutor_id","nama_tutor","siswa_id","nama_panggilan","nama_lengkap","hari","jam_mulai","tipe_sesi","aktif"])

# ─────────────────────────────────────────────────────────────
# 6. SESI / ABSENSI HISTORIS (Sept–Nov 2026)
# ─────────────────────────────────────────────────────────────
print("\n📋 Generating sesi/absensi historis...")

dates_by_day = {d: [] for d in HARI_LIST}
cur = date(2026, 9, 1)
end = date(2026, 11, 27)
while cur <= end:
    dates_by_day[HARI_LIST[cur.weekday()]].append(cur)
    cur += timedelta(days=1)

tarif_lookup = {row[0]: row[7] for row in siswa_rows}
sesi_rows    = []
se_counter   = 1

for jrow in jadwal_rows:
    jid, tid, sid, hari, jam, tipe, aktif = jrow
    if aktif == "False":
        continue
    tarif_val = tarif_lookup.get(sid, 15000)
    for d in dates_by_day.get(hari, []):
        r = random.random()
        if r < 0.92:   status = "Hadir"
        elif r < 0.97: status = "Izin"
        else:          status = "Libur"

        catatan = ""
        if status == "Izin":
            catatan = random.choice(["Izin sakit","izin","Izin kegiatan sekolah","sakit","ijin","izin ada acara"])
        elif status == "Libur":
            catatan = random.choice(["Libur nasional","libur","Libur sekolah"])
        elif random.random() < 0.04:
            catatan = random.choice(["hadir","ok","hadir terlambat 10 mnt"])

        sesi_rows.append([f"SE{se_counter:04d}", jid, sid, tid, str(d), status, tarif_val, catatan])
        se_counter += 1

print(f"  Total sesi: {len(sesi_rows)}")
w(f"{OUT}/sesi.csv", sesi_rows,
  ["sesi_id","jadwal_id","siswa_id","tutor_id","tanggal","status","tarif_dipakai","catatan"])

# ─────────────────────────────────────────────────────────────
# 7. PEMBAYARAN HISTORIS
# ─────────────────────────────────────────────────────────────
print("\n📋 Generating pembayaran historis...")

hadir_by_siswa_month = defaultdict(list)
for row in sesi_rows:
    se_id, jid, sid, tid, tgl, status, tarif_val, cat = row
    if status == "Hadir":
        d   = date.fromisoformat(tgl)
        key = (sid, d.year, d.month, tid)
        hadir_by_siswa_month[key].append(int(tarif_val))

bayar_rows = []
b_counter  = 1
metode_opts  = ["Cash","Transfer","cash","transfer","BCA","BRI","Dana","OVO","Gopay"]
catatan_pool = ["","","","","lunas","Lunas","bayar bulan ini","cicilan",
                "belum full","kurang 5rb","dibayar ibu","titip ke kak Nella",
                "transfer langsung","bukti terlampir",""]

for (sid, yr, mo, tid), tarifs in hadir_by_siswa_month.items():
    total = sum(tarifs)
    r = random.random()
    if r < 0.05:    nominal = total - random.choice([5000,10000,15000])
    elif r < 0.08:  nominal = total + random.choice([5000,10000])
    else:           nominal = total

    if random.random() < 0.10 and len(tarifs) > 4:
        split = len(tarifs) // 2
        nom1  = sum(tarifs[:split])
        nom2  = total - nom1
        for nom in [nom1, nom2]:
            d_pay   = date(yr, mo, random.randint(1, 28))
            catatan = random.choice(catatan_pool)
            bayar_rows.append([f"B{b_counter:03d}", sid, "Harian", nom,
                                str(d_pay), random.choice(metode_opts), tid, catatan])
            b_counter += 1
    else:
        d_pay   = date(yr, mo, min(28, random.randint(20, 31)))
        if random.random() < 0.05:
            d_pay = date(yr, mo, random.randint(1, 10))
        catatan = random.choice(catatan_pool)
        bayar_rows.append([f"B{b_counter:03d}", sid, "Bulanan", nominal,
                           str(d_pay), random.choice(metode_opts), tid, catatan])
        b_counter += 1
        # ~3% duplikat untuk test fitur peringatan
        if random.random() < 0.03:
            bayar_rows.append([f"B{b_counter:03d}", sid, "Bulanan", nominal,
                               str(d_pay), random.choice(metode_opts), tid, "DUPLIKAT?"])
            b_counter += 1

print(f"  Total pembayaran: {len(bayar_rows)}")
w(f"{OUT}/pembayaran.csv", bayar_rows,
  ["bayar_id","siswa_id","periode","nominal","tanggal_bayar","metode","dicatat_oleh","catatan"])

# ─────────────────────────────────────────────────────────────
# SUMMARY
# ─────────────────────────────────────────────────────────────
print(f"\n✅ Selesai! Semua file ada di: {OUT}")
print(f"\n{'File':<35} {'Rows':>6}  {'Size':>10}")
print("-" * 55)
for f in ["tutor.csv","tarif.csv","siswa.csv","jadwal.csv","jadwal_per_tutor.csv","sesi.csv","pembayaran.csv"]:
    path = os.path.join(OUT, f)
    with open(path, encoding="utf-8-sig") as fh:
        rows = sum(1 for _ in fh) - 1
    size = os.path.getsize(path)
    print(f"  {f:<33} {rows:>6}  {size:>8,} bytes")

# Verifikasi field kosong di siswa
print("\n🔍 Verifikasi field kosong di siswa.csv:")
with open(f"{OUT}/siswa.csv", encoding="utf-8-sig") as fh:
    reader = csv.reader(fh)
    next(reader)
    empty_count = sum(1 for row in reader if any(c == "" for c in row))
print(f"  Baris dengan field kosong: {empty_count} (target: 2)")
