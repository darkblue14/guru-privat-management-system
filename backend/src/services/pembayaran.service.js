const prisma = require('../config/prisma');
const { createIdGenerator } = require('../utils/idGenerator');
const AppError = require('../utils/AppError');

const toDate = (value) => new Date(`${value}T00:00:00.000Z`);

// scope.tutor_id diisi untuk akun tutor: hanya boleh menyentuh siswa binaannya sendiri.
async function assertStudent(siswa_id, tutorId) {
  const siswa = await prisma.siswa.findUnique({ where: { siswa_id } });
  if (!siswa || siswa.status !== 'Aktif') throw new AppError('Siswa tidak ditemukan atau sudah nonaktif.', 404, 'STUDENT_NOT_FOUND');
  if (tutorId && siswa.tutor_id !== tutorId) throw new AppError('Siswa ini bukan binaan akun tutor Anda.', 403, 'FORBIDDEN');
  return siswa;
}

// Dipertahankan untuk kompatibilitas data lama.
exports.calculate = async ({ siswa_id, periode, bulan }) => {
  const siswa = await assertStudent(siswa_id);
  let jumlah_sesi = 1;
  if (periode === 'Bulanan') {
    const [y, m] = bulan.split('-').map(Number);
    const start = new Date(Date.UTC(y, m - 1, 1));
    const end = new Date(Date.UTC(y, m, 1));
    jumlah_sesi = await prisma.sesi.count({ where: { siswa_id, tanggal: { gte: start, lt: end }, status: 'Hadir' } });
  }
  return { siswa_id, nama_siswa: siswa.nama, periode, bulan: bulan || null, jumlah_sesi, tarif_per_sesi: siswa.tarif, nominal: jumlah_sesi * siswa.tarif };
};

// Daftar sesi Hadir yang belum dibayar milik satu siswa (dasar pemilihan sesi saat pembayaran).
exports.unpaidSessions = async ({ siswa_id, jenis_les, mulai, selesai }, scope = {}) => {
  const siswa = await assertStudent(siswa_id, scope.tutor_id);
  const tanggal = {};
  if (mulai) tanggal.gte = toDate(mulai);
  if (selesai) tanggal.lte = toDate(selesai);
  const sesi = await prisma.sesi.findMany({
    where: {
      siswa_id,
      status: 'Hadir',
      bayar_id: null,
      ...(Object.keys(tanggal).length ? { tanggal } : {}),
      ...(jenis_les ? { OR: [{ jenis_les }, { jenis_les: null, siswa: { jenis_les } }] } : {}),
    },
    orderBy: [{ tanggal: 'asc' }, { created_at: 'asc' }],
    select: {
      sesi_id: true,
      tanggal: true,
      tarif_dipakai: true,
      jenis_les: true,
      lokasi_les: true,
      catatan: true,
      jadwal: { select: { jam_mulai: true } },
    },
  });
  return {
    siswa: { siswa_id: siswa.siswa_id, nama: siswa.nama, jenis_les: siswa.jenis_les, lokasi_les: siswa.lokasi_les, tarif: siswa.tarif },
    sesi: sesi.map((item) => ({
      sesi_id: item.sesi_id,
      tanggal: item.tanggal,
      jam_mulai: item.jadwal?.jam_mulai || null,
      tarif: item.tarif_dipakai,
      jenis_les: item.jenis_les || siswa.jenis_les,
      lokasi_les: item.lokasi_les || siswa.lokasi_les,
      catatan: item.catatan,
    })),
  };
};

// Satu pembayaran = kumpulan sesi terpilih. Nominal dihitung server dari tarif tiap sesi.
exports.create = async (data, scope = {}) => {
  const siswa = await assertStudent(data.siswa_id, scope.tutor_id);
  const ids = [...new Set(data.sesi_ids)];

  return prisma.$transaction(async (tx) => {
    const sesi = await tx.sesi.findMany({
      where: { sesi_id: { in: ids }, siswa_id: siswa.siswa_id, status: 'Hadir', bayar_id: null },
      select: { sesi_id: true, tarif_dipakai: true },
    });
    if (sesi.length !== ids.length) {
      throw new AppError('Sebagian sesi tidak valid atau sudah dibayar. Muat ulang daftar sesi lalu pilih kembali.', 409, 'SESSION_UNAVAILABLE');
    }
    const nominal = sesi.reduce((sum, item) => sum + item.tarif_dipakai, 0);
    const bayar_id = await createIdGenerator('pembayaran', tx)();
    const pembayaran = await tx.pembayaran.create({
      data: {
        bayar_id,
        siswa_id: siswa.siswa_id,
        periode: 'Sesi',
        nominal,
        tanggal_bayar: toDate(data.tanggal_bayar),
        metode: data.metode,
        metode_kategori: data.metode,
        channel_bayar: data.metode,
        dicatat_oleh: scope.tutor_id || data.dicatat_oleh || 'admin',
        catatan: data.catatan || null,
      },
      include: { siswa: { select: { siswa_id: true, nama: true, jenis_les: true, tutor_id: true } } },
    });
    const updated = await tx.sesi.updateMany({ where: { sesi_id: { in: ids }, bayar_id: null }, data: { bayar_id } });
    if (updated.count !== ids.length) throw new AppError('Sesi baru saja dibayar oleh pengguna lain. Muat ulang daftar sesi.', 409, 'SESSION_UNAVAILABLE');
    return { ...pembayaran, jumlah_sesi: ids.length };
  }, { timeout: 30000 });
};

exports.studentsOfTutor = (tutorId) => prisma.siswa.findMany({
  where: { tutor_id: tutorId, status: 'Aktif' },
  orderBy: { nama: 'asc' },
  select: { siswa_id: true, nama: true, jenis_les: true, lokasi_les: true, tarif: true },
});
