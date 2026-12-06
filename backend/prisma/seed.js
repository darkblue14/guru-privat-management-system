require('dotenv').config();
const fs = require('node:fs');
const path = require('node:path');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();
const DATA_DIR = path.join(__dirname, '..', 'data');
const DS_DATA_DIR = path.join(__dirname, '..', '..', 'data-science', 'data', 'cleaned');
const CSV_FILES = ['tutor', 'siswa', 'tarif', 'jadwal', 'sesi', 'pembayaran'];

// CSV reader kecil agar seed tidak membutuhkan dependency parser tambahan.
function parseCsv(content) {
  const rows = [];
  let row = [], cell = '', quoted = false;
  const input = content.replace(/^\uFEFF/, '');
  for (let i = 0; i < input.length; i += 1) {
    const char = input[i];
    if (char === '"' && quoted && input[i + 1] === '"') { cell += '"'; i += 1; }
    else if (char === '"') quoted = !quoted;
    else if (char === ',' && !quoted) { row.push(cell.trim()); cell = ''; }
    else if ((char === '\n' || char === '\r') && !quoted) {
      if (char === '\r' && input[i + 1] === '\n') i += 1;
      row.push(cell.trim());
      if (row.some((value) => value !== '')) rows.push(row);
      row = []; cell = '';
    } else cell += char;
  }
  if (cell.length || row.length) { row.push(cell.trim()); rows.push(row); }
  if (rows.length < 2) return [];
  const headers = rows.shift().map((header) => header.trim());
  return rows.map((values) => Object.fromEntries(headers.map((header, index) => [header, values[index] ?? ''])));
}

const asInt = (value, field) => {
  const number = Number(value);
  if (!Number.isInteger(number)) throw new Error(`Nilai ${field} harus berupa bilangan bulat: ${value}`);
  return number;
};
const asDate = (value, field) => {
  const date = new Date(`${String(value).slice(0, 10)}T00:00:00.000Z`);
  if (Number.isNaN(date.getTime())) throw new Error(`Format tanggal ${field} tidak valid: ${value}`);
  return date;
};
const asBool = (value) => ['true', '1', 'ya', 'aktif'].includes(String(value).toLowerCase());

function loadCsvDataset() {
  const candidates = [
    { directory: DS_DATA_DIR, suffix: '_clean' },
    { directory: DATA_DIR, suffix: '' },
  ];
  const source = candidates.find(({ directory, suffix }) => CSV_FILES.every((name) => fs.existsSync(path.join(directory, `${name}${suffix}.csv`))));
  if (!source) return null;
  const raw = Object.fromEntries(CSV_FILES.map((name) => {
    const records = parseCsv(fs.readFileSync(path.join(source.directory, `${name}${source.suffix}.csv`), 'utf8'));
    if (name === 'tutor') return [name, records.map((record) => ({ ...record, nama: record.nama || record.nama_tutor }))];
    if (name === 'pembayaran') return [name, records.map((record) => ({ ...record, metode: record.metode_kategori || record.metode }))];
    return [name, records];
  }));
  const required = {
    tutor: ['tutor_id', 'nama', 'wilayah'],
    siswa: ['siswa_id', 'nama', 'jenis_les', 'lokasi_les', 'tutor_id', 'tarif'],
    tarif: ['tarif_id', 'jenis_les', 'lokasi_les', 'area', 'harga_min', 'harga_max', 'durasi_menit'],
    jadwal: ['jadwal_id', 'siswa_id', 'tutor_id', 'hari', 'jam_mulai'],
    sesi: ['sesi_id', 'siswa_id', 'tutor_id', 'tanggal', 'status', 'tarif_dipakai'],
    pembayaran: ['bayar_id', 'siswa_id', 'periode', 'nominal', 'tanggal_bayar', 'metode', 'dicatat_oleh'],
  };
  for (const [table, fields] of Object.entries(required)) {
    if (!raw[table].length) throw new Error(`${table}.csv kosong atau header tidak terbaca.`);
    for (const [index, record] of raw[table].entries()) {
      for (const field of fields) if (record[field] === undefined || record[field] === '') {
        throw new Error(`${table}.csv baris data ${index + 2}: kolom ${field} wajib diisi.`);
      }
    }
  }
  return {
    tutor: raw.tutor.map((r) => ({ tutor_id: r.tutor_id, nama: r.nama, wilayah: r.wilayah, area: r.area || null, desa: r.desa || null, no_hp: r.no_hp || null, status: r.status || 'Aktif' })),
    siswa: raw.siswa.map((r) => ({ siswa_id: r.siswa_id, nama: r.nama, alamat: asBool(r.is_alamat_missing) ? null : r.alamat || null, area: r.area || null, desa: r.desa || null, jenis_les: r.jenis_les, lokasi_les: r.lokasi_les, tutor_id: r.tutor_id, tarif: asInt(r.tarif, 'tarif'), status: r.status || 'Aktif' })),
    tarif: raw.tarif.map((r) => ({ tarif_id: r.tarif_id, jenis_les: r.jenis_les, lokasi_les: r.lokasi_les, area: r.area, harga_min: asInt(r.harga_min, 'harga_min'), harga_max: asInt(r.harga_max, 'harga_max'), durasi_menit: r.durasi_menit })),
    jadwal: raw.jadwal.map((r) => ({ jadwal_id: r.jadwal_id, siswa_id: r.siswa_id, tutor_id: r.tutor_id, hari: r.hari, jam_mulai: r.jam_mulai, slot_waktu: r.slot_waktu || null, tipe_sesi: r.tipe_sesi || 'Individual', aktif: r.aktif === '' || r.aktif === undefined ? true : asBool(r.aktif) })),
    sesi: raw.sesi.map((r) => ({ sesi_id: r.sesi_id, jadwal_id: r.jadwal_id || null, siswa_id: r.siswa_id, tutor_id: r.tutor_id, tanggal: asDate(r.tanggal, 'tanggal'), status: r.status, tarif_dipakai: asInt(r.tarif_dipakai, 'tarif_dipakai'), catatan: r.catatan || null })),
    pembayaran: raw.pembayaran.map((r) => ({ bayar_id: r.bayar_id, siswa_id: r.siswa_id, periode: r.periode, nominal: asInt(r.nominal, 'nominal'), tanggal_bayar: asDate(r.tanggal_bayar, 'tanggal_bayar'), metode: r.metode, metode_kategori: r.metode_kategori || r.metode, channel_bayar: r.channel_bayar || r.metode, dicatat_oleh: r.dicatat_oleh, catatan: r.catatan || null })),
  };
}

function buildSyntheticDataset() {
  const wilayahTutor = ['Tegalglagah', 'Slatri', 'Petunjungan', 'Sitanggal', 'Jagalempeni', 'Karangsari', 'Tegalglagah', 'Luar'];
  const tutor = Array.from({ length: 8 }, (_, i) => ({
    tutor_id: `T${String(i + 1).padStart(3, '0')}`,
    nama: ['Ayu Lestari', 'Budi Santoso', 'Citra Maharani', 'Dimas Pratama', 'Eka Wulandari', 'Fajar Nugroho', 'Gita Permata', 'Hendra Saputra'][i],
    wilayah: wilayahTutor[i], area: wilayahTutor[i] === 'Tegalglagah' ? 'Tegalglagah' : 'Luar', desa: wilayahTutor[i], no_hp: `08${String(1200000000 + i * 13791)}`, status: 'Aktif',
  }));

  const tarif = [];
  let tarifIndex = 1;
  for (const jenis_les of ['Calistung', 'Mapel']) {
    for (const lokasi_les of ['Tempat', 'Rumah']) {
      for (const area of ['Tegalglagah', 'Luar']) {
        const base = jenis_les === 'Calistung' ? 15000 : 20000;
        const locationAdd = lokasi_les === 'Rumah' ? 5000 : 0;
        const areaAdd = area === 'Luar' ? 5000 : 0;
        const min = base + locationAdd + areaAdd;
        tarif.push({ tarif_id: `TR${String(tarifIndex++).padStart(3, '0')}`, jenis_les, lokasi_les, area, harga_min: min, harga_max: min + 10000, durasi_menit: jenis_les === 'Calistung' ? '30-45' : '45-90' });
      }
    }
  }

  const namaSiswa = ['Aditya Pratama','Aisyah Putri','Akbar Maulana','Amelia Safitri','Andi Wijaya','Anisa Rahma','Aqila Zahra','Arif Hidayat','Aulia Nabila','Bagas Saputra','Cahya Ramadhan','Daffa Alfarizi','Dewi Anggraini','Dina Oktavia','Farhan Akbar','Fauzan Rizky','Fitri Handayani','Galih Permana','Intan Puspita','Keyla Maharani','Luthfi Hakim','Maya Salsabila','Nadia Azzahra','Naufal Ilham','Nisa Khairunnisa','Rafi Kurniawan','Rania Putri','Rizky Firmansyah','Siti Aulia','Zahra Amalia'];
  const desa = ['Tegalglagah', 'Slatri', 'Petunjungan', 'Sitanggal', 'Jagalempeni', 'Karangsari', 'Larangan', 'Brebes'];
  const siswa = namaSiswa.map((nama, i) => {
    const jenis_les = i % 2 === 0 ? 'Calistung' : 'Mapel';
    const lokasi_les = i % 10 < 3 ? 'Tempat' : 'Rumah';
    const area = lokasi_les === 'Tempat' || i % 5 < 3 ? 'Tegalglagah' : 'Luar';
    const rate = tarif.find((item) => item.jenis_les === jenis_les && item.lokasi_les === lokasi_les && item.area === area);
    return { siswa_id: `S${String(i + 1).padStart(3, '0')}`, nama, alamat: `Desa ${desa[i % desa.length]}, Brebes`, area, desa: desa[i % desa.length], jenis_les, lokasi_les, tutor_id: `T${String((i % 8) + 1).padStart(3, '0')}`, tarif: rate.harga_min + (i % 3) * 2500, status: 'Aktif' };
  });

  const hari = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];
  const jadwal = [];
  let jadwalIndex = 1;
  siswa.forEach((student, i) => {
    [i % 7, (i + 3) % 7].forEach((dayIndex, slot) => {
      jadwal.push({ jadwal_id: `J${String(jadwalIndex++).padStart(3, '0')}`, siswa_id: student.siswa_id, tutor_id: student.tutor_id, hari: hari[dayIndex], jam_mulai: slot === 0 ? '15:00' : '16:00', slot_waktu: 'Sore', tipe_sesi: 'Individual', aktif: true });
    });
  });

  const dateForWeekday = (year, month, dayOfWeek, occurrence) => {
    const first = new Date(Date.UTC(year, month - 1, 1));
    const offset = (dayOfWeek - first.getUTCDay() + 7) % 7;
    return new Date(Date.UTC(year, month - 1, 1 + offset + occurrence * 7));
  };
  const dayMap = { Minggu: 0, Senin: 1, Selasa: 2, Rabu: 3, Kamis: 4, Jumat: 5, Sabtu: 6 };
  const sesi = [];
  let sesiIndex = 1;
  jadwal.forEach((schedule, j) => {
    const student = siswa.find((item) => item.siswa_id === schedule.siswa_id);
    for (const [year, month, weeks] of [[2026, 10, 4], [2026, 11, 5]]) {
      for (let week = 0; week < weeks; week += 1) {
        const date = dateForWeekday(year, month, dayMap[schedule.hari], week);
        if (date.getUTCMonth() !== month - 1 || date.getUTCDate() > (month === 10 ? 31 : 30)) continue;
        // Satu jadwal sengaja tidak memiliki record sesi untuk skenario anomali.
        if (schedule.jadwal_id === 'J001' && year === 2026 && month === 11 && week === 2) continue;
        const pattern = (sesiIndex + j + week) % 20;
        const status = pattern === 0 ? 'Libur' : pattern <= 3 ? 'Izin' : 'Hadir';
        sesi.push({ sesi_id: `SE${String(sesiIndex++).padStart(4, '0')}`, jadwal_id: schedule.jadwal_id, siswa_id: student.siswa_id, tutor_id: schedule.tutor_id, tanggal: date, status, tarif_dipakai: student.tarif, catatan: status === 'Izin' ? 'Izin keluarga' : status === 'Libur' ? 'Libur terjadwal' : null });
      }
    }
  });
  // Sesi tambahan di luar jadwal rutin.
  sesi.push({ sesi_id: `SE${String(sesiIndex++).padStart(4, '0')}`, jadwal_id: null, siswa_id: 'S003', tutor_id: 'T003', tanggal: new Date('2026-11-28T00:00:00.000Z'), status: 'Hadir', tarif_dipakai: siswa[2].tarif, catatan: 'Sesi tambahan di luar jadwal rutin' });

  const pembayaran = [];
  let bayarIndex = 1;
  siswa.forEach((student, i) => {
    for (const [month, date] of [['10', '2026-10-05'], ['11', '2026-11-05']]) {
      const metode = i % 2 === 0 ? 'Transfer' : 'Cash';
      pembayaran.push({ bayar_id: `B${String(bayarIndex++).padStart(3, '0')}`, siswa_id: student.siswa_id, periode: 'Bulanan', nominal: student.tarif * (month === '10' ? 8 : 8), tanggal_bayar: new Date(`${date}T00:00:00.000Z`), metode, metode_kategori: metode, channel_bayar: metode, dicatat_oleh: student.tutor_id, catatan: `Pembayaran bulan ${month === '10' ? 'Oktober' : 'November'} 2026` });
    }
  });
  // Anomali 1: pembayaran ganda untuk siswa dan bulan yang sama.
  pembayaran.push({ bayar_id: `B${String(bayarIndex++).padStart(3, '0')}`, siswa_id: 'S001', periode: 'Bulanan', nominal: siswa[0].tarif * 8, tanggal_bayar: new Date('2026-11-12T00:00:00.000Z'), metode: 'Cash', metode_kategori: 'Cash', channel_bayar: 'Cash', dicatat_oleh: 'admin', catatan: 'DATA UJI ANOMALI: pembayaran ganda bulan November' });
  // Anomali 2: nominal jauh di atas tarif normal.
  pembayaran.push({ bayar_id: `B${String(bayarIndex++).padStart(3, '0')}`, siswa_id: 'S002', periode: 'Harian', nominal: 2500000, tanggal_bayar: new Date('2026-11-18T00:00:00.000Z'), metode: 'Transfer', metode_kategori: 'Transfer', channel_bayar: 'Transfer', dicatat_oleh: 'admin', catatan: 'DATA UJI ANOMALI: nominal tidak wajar' });

  return { tutor, siswa, tarif, jadwal, sesi, pembayaran };
}

async function main() {
  const csvDataset = loadCsvDataset();
  const dataset = csvDataset || buildSyntheticDataset();
  const source = csvDataset ? 'CSV Data Science' : 'Synthetic fallback';
  console.log(`Mode seed: ${source}`);
  console.log('Mengosongkan tabel untuk memastikan seed dapat dijalankan ulang...');

  await prisma.$transaction(async (tx) => {
    await tx.aiSummaryHistory.deleteMany();
    await tx.pembayaran.deleteMany();
    await tx.sesi.deleteMany();
    await tx.jadwal.deleteMany();
    await tx.siswa.deleteMany();
    await tx.tarif.deleteMany();
    await tx.tutor.deleteMany();

    await tx.tutor.createMany({ data: dataset.tutor });
    await tx.tarif.createMany({ data: dataset.tarif });
    await tx.siswa.createMany({ data: dataset.siswa });
    await tx.jadwal.createMany({ data: dataset.jadwal });
    await tx.sesi.createMany({ data: dataset.sesi });
    await tx.pembayaran.createMany({ data: dataset.pembayaran });
  });

  console.log('Seed berhasil:');
  for (const table of ['tutor', 'tarif', 'siswa', 'jadwal', 'sesi', 'pembayaran']) {
    console.log(`- ${table}: ${dataset[table].length} baris`);
  }
  console.log('Catatan: proses seed menghapus seluruh isi tabel aplikasi sebelum mengisi ulang.');
}

if (require.main === module) {
  main()
    .catch((error) => { console.error('Seed gagal:', error); process.exitCode = 1; })
    .finally(async () => { await prisma.$disconnect(); });
}

module.exports = { loadCsvDataset, buildSyntheticDataset };
