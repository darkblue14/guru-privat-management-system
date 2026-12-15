// Membuat data dummy khusus untuk pengujian role TUTOR (siswa, jadwal aktif, dan sesi belum dibayar).
// Aman terhadap dataset DS: hanya menambah data bertanda "(Uji Tutor)" untuk tutor_id target.
// Pemakaian:
//   node scripts/seed-tutor-demo.js T009
//   node scripts/seed-tutor-demo.js T009 --clean   (hapus seluruh data dummy "(Uji Tutor)" milik T009)
require('dotenv').config();
const prisma = require('../src/config/prisma');
const { createIdGenerator } = require('../src/utils/idGenerator');

const TAG = '(Uji Tutor)';
const tutorId = (process.argv[2] || 'T009').trim();
const cleanOnly = process.argv.includes('--clean');

const d = (iso) => new Date(`${iso}T00:00:00.000Z`);

async function cleanDemo(tx) {
  const demoStudents = await tx.siswa.findMany({
    where: { tutor_id: tutorId, nama: { contains: TAG } },
    select: { siswa_id: true },
  });
  const studentIds = demoStudents.map((s) => s.siswa_id);
  if (!studentIds.length) return { siswa: 0, jadwal: 0, sesi: 0, pembayaran: 0 };

  const sesiDel = await tx.sesi.deleteMany({ where: { siswa_id: { in: studentIds } } });
  const bayarDel = await tx.pembayaran.deleteMany({ where: { siswa_id: { in: studentIds } } });
  const jadwalDel = await tx.jadwal.deleteMany({ where: { siswa_id: { in: studentIds } } });
  const siswaDel = await tx.siswa.deleteMany({ where: { siswa_id: { in: studentIds } } });
  return { siswa: siswaDel.count, jadwal: jadwalDel.count, sesi: sesiDel.count, pembayaran: bayarDel.count };
}

async function main() {
  const tutor = await prisma.tutor.findUnique({ where: { tutor_id: tutorId } });
  if (!tutor) throw new Error(`Tutor ${tutorId} tidak ditemukan.`);

  const result = await prisma.$transaction(async (tx) => {
    const cleaned = await cleanDemo(tx);
    if (cleanOnly) return { cleaned, created: null };

    const nextSiswaId = createIdGenerator('siswa', tx);
    const nextJadwalId = createIdGenerator('jadwal', tx);
    const nextSesiId = createIdGenerator('sesi', tx);

    // 1. Buat 3 siswa binaan dummy untuk tutor target
    const studentDefs = [
      { key: 'rafi', nama: `Rafi Pratama ${TAG}`, alamat: 'Jl. Tegalglagah RT 02', area: 'Tegalglagah', desa: 'Tegalglagah', jenis_les: 'Calistung', lokasi_les: 'Tempat', tarif: 15000 },
      { key: 'alya', nama: `Alya Putri ${TAG}`, alamat: 'Desa Jagalempeni RT 04', area: 'Luar', desa: 'Jagalempeni', jenis_les: 'Mapel', lokasi_les: 'Rumah', tarif: 30000 },
      { key: 'bima', nama: `Bima Saputra ${TAG}`, alamat: 'Jl. Raya Tegalglagah RT 05', area: 'Tegalglagah', desa: 'Tegalglagah', jenis_les: 'Mapel', lokasi_les: 'Tempat', tarif: 15000 },
    ];

    const students = {};
    for (const def of studentDefs) {
      const siswa_id = await nextSiswaId();
      const { key, ...payload } = def;
      students[key] = await tx.siswa.create({ data: { siswa_id, tutor_id: tutorId, status: 'Aktif', ...payload } });
    }

    // 2. Buat 10 jadwal aktif (mencakup Senin / hari ini agar siap langsung diabsen + hari lain)
    const scheduleDefs = [
      { key: 'rafi_sen', student: 'rafi', hari: 'Senin', jam_mulai: '09:00', slot_waktu: 'Pagi', tipe_sesi: 'Individual' },
      { key: 'rafi_rab', student: 'rafi', hari: 'Rabu', jam_mulai: '09:00', slot_waktu: 'Pagi', tipe_sesi: 'Individual' },
      { key: 'rafi_jum', student: 'rafi', hari: 'Jumat', jam_mulai: '09:00', slot_waktu: 'Pagi', tipe_sesi: 'Individual' },
      { key: 'alya_sen', student: 'alya', hari: 'Senin', jam_mulai: '15:30', slot_waktu: 'Sore', tipe_sesi: 'Individual' },
      { key: 'alya_sel', student: 'alya', hari: 'Selasa', jam_mulai: '15:30', slot_waktu: 'Sore', tipe_sesi: 'Individual' },
      { key: 'alya_kam', student: 'alya', hari: 'Kamis', jam_mulai: '16:00', slot_waktu: 'Sore', tipe_sesi: 'Individual' },
      { key: 'alya_sab', student: 'alya', hari: 'Sabtu', jam_mulai: '10:00', slot_waktu: 'Pagi', tipe_sesi: 'Individual' },
      { key: 'bima_sen', student: 'bima', hari: 'Senin', jam_mulai: '18:30', slot_waktu: 'Malam', tipe_sesi: 'Individual' },
      { key: 'bima_rab', student: 'bima', hari: 'Rabu', jam_mulai: '18:30', slot_waktu: 'Malam', tipe_sesi: 'Individual' },
      { key: 'bima_jum', student: 'bima', hari: 'Jumat', jam_mulai: '18:30', slot_waktu: 'Malam', tipe_sesi: 'Individual' },
    ];

    const schedules = {};
    for (const def of scheduleDefs) {
      const jadwal_id = await nextJadwalId();
      schedules[def.key] = await tx.jadwal.create({
        data: {
          jadwal_id,
          siswa_id: students[def.student].siswa_id,
          tutor_id: tutorId,
          hari: def.hari,
          jam_mulai: def.jam_mulai,
          slot_waktu: def.slot_waktu,
          tipe_sesi: def.tipe_sesi,
          aktif: true,
        },
      });
    }

    // 3. Buat 13 sesi di bulan Desember 2026 (2026-12-01 s/d 2026-12-11, bayar_id = null)
    // Hari ini (2026-12-14 / Senin) sengaja dikosongkan agar tutor bisa langsung uji input Absensi Hari Ini.
    const sessionDefs = [
      // Alya: 5 sesi Hadir belum dibayar (total Rp 145.000, variasi jenis/lokasi/tarif untuk uji filter)
      { student: 'alya', sched: 'alya_sel', tanggal: '2026-12-01', status: 'Hadir', jenis_les: 'Mapel', lokasi_les: 'Rumah', tarif_dipakai: 30000, catatan: 'Matematika bab pecahan' },
      { student: 'alya', sched: 'alya_kam', tanggal: '2026-12-03', status: 'Hadir', jenis_les: 'Mapel', lokasi_les: 'Rumah', tarif_dipakai: 35000, catatan: 'Tambah durasi 90 menit' },
      { student: 'alya', sched: 'alya_sab', tanggal: '2026-12-05', status: 'Hadir', jenis_les: 'Mapel', lokasi_les: 'Tempat', tarif_dipakai: 15000, catatan: 'Siswa datang ke tempat les' },
      { student: 'alya', sched: 'alya_sel', tanggal: '2026-12-08', status: 'Hadir', jenis_les: 'Calistung', lokasi_les: 'Rumah', tarif_dipakai: 25000, catatan: 'Latihan berhitung cepat' },
      { student: 'alya', sched: 'alya_kam', tanggal: '2026-12-10', status: 'Hadir', jenis_les: 'Mapel', lokasi_les: 'Rumah', tarif_dipakai: 40000, catatan: 'Persiapan ujian 90 menit' },

      // Rafi: 4 sesi Hadir belum dibayar (total Rp 70.000)
      { student: 'rafi', sched: 'rafi_rab', tanggal: '2026-12-02', status: 'Hadir', jenis_les: 'Calistung', lokasi_les: 'Tempat', tarif_dipakai: 15000, catatan: 'Latihan membaca suku kata' },
      { student: 'rafi', sched: 'rafi_jum', tanggal: '2026-12-04', status: 'Hadir', jenis_les: 'Calistung', lokasi_les: 'Tempat', tarif_dipakai: 15000, catatan: 'Penjumlahan dasar' },
      { student: 'rafi', sched: 'rafi_rab', tanggal: '2026-12-09', status: 'Hadir', jenis_les: 'Calistung', lokasi_les: 'Rumah', tarif_dipakai: 25000, catatan: 'Privat ke rumah hari ini' },
      { student: 'rafi', sched: 'rafi_jum', tanggal: '2026-12-11', status: 'Hadir', jenis_les: 'Calistung', lokasi_les: 'Tempat', tarif_dipakai: 15000, catatan: 'Menulis kalimat pendek' },

      // Bima: 3 sesi Hadir belum dibayar (total Rp 55.000) + 1 sesi Izin (tidak muncul di tagihan bayar)
      { student: 'bima', sched: 'bima_rab', tanggal: '2026-12-02', status: 'Hadir', jenis_les: 'Mapel', lokasi_les: 'Tempat', tarif_dipakai: 15000, catatan: 'PR IPA' },
      { student: 'bima', sched: 'bima_jum', tanggal: '2026-12-04', status: 'Izin', jenis_les: 'Mapel', lokasi_les: 'Tempat', tarif_dipakai: 15000, catatan: 'Izin acara keluarga' },
      { student: 'bima', sched: 'bima_rab', tanggal: '2026-12-09', status: 'Hadir', jenis_les: 'Mapel', lokasi_les: 'Tempat', tarif_dipakai: 15000, catatan: 'Latihan Bahasa Inggris' },
      { student: 'bima', sched: 'bima_jum', tanggal: '2026-12-11', status: 'Hadir', jenis_les: 'Mapel', lokasi_les: 'Rumah', tarif_dipakai: 25000, catatan: 'Privat persiapan ulangan' },
    ];

    const sessions = [];
    for (const def of sessionDefs) {
      const sesi_id = await nextSesiId();
      sessions.push(await tx.sesi.create({
        data: {
          sesi_id,
          jadwal_id: schedules[def.sched].jadwal_id,
          siswa_id: students[def.student].siswa_id,
          tutor_id: tutorId,
          tanggal: d(def.tanggal),
          status: def.status,
          tarif_dipakai: def.tarif_dipakai,
          jenis_les: def.jenis_les,
          lokasi_les: def.lokasi_les,
          catatan: def.catatan,
          bayar_id: null,
        },
      }));
    }

    return {
      cleaned,
      created: {
        tutor: { tutor_id: tutor.tutor_id, nama: tutor.nama },
        siswa: Object.values(students).map((s) => ({ siswa_id: s.siswa_id, nama: s.nama, jenis_les: s.jenis_les, lokasi_les: s.lokasi_les, tarif: s.tarif })),
        jadwal_count: Object.keys(schedules).length,
        sesi_count: sessions.length,
        sesi_hadir_belum_bayar: sessions.filter((s) => s.status === 'Hadir').length,
      },
    };
  }, { timeout: 30000 });

  console.log(JSON.stringify(result, null, 2));
}

main()
  .catch((error) => {
    console.error(error.message || error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
