const prisma = require('../config/prisma');
const { createIdGenerator } = require('../utils/idGenerator');
const { saveOne } = require('./absensi.service');
const AppError = require('../utils/AppError');

const days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

exports.schedules = async (tutorId) => prisma.jadwal.findMany({
  where: { tutor_id: tutorId, aktif: true },
  select: {
    jadwal_id: true,
    hari: true,
    jam_mulai: true,
    slot_waktu: true,
    tipe_sesi: true,
    siswa: { select: { siswa_id: true, nama: true, jenis_les: true, lokasi_les: true, tarif: true } },
  },
  orderBy: [{ hari: 'asc' }, { jam_mulai: 'asc' }],
});

exports.attendanceForDate = async (tutorId, dateString) => {
  const date = new Date(`${dateString}T00:00:00.000Z`);
  if (Number.isNaN(date.getTime())) {
    throw new AppError('Tanggal tidak valid.', 400, 'VALIDATION_ERROR');
  }

  const weekday = days[date.getUTCDay()];
  const [schedules, sessions] = await Promise.all([
    prisma.jadwal.findMany({
      where: { tutor_id: tutorId, aktif: true, hari: weekday },
      select: {
        jadwal_id: true,
        siswa_id: true,
        jam_mulai: true,
        siswa: { select: { nama: true, jenis_les: true, lokasi_les: true, tarif: true } },
      },
      orderBy: { jam_mulai: 'asc' },
    }),
    prisma.sesi.findMany({ where: { tutor_id: tutorId, tanggal: date } }),
  ]);
  const bySchedule = new Map(sessions.filter((session) => session.jadwal_id)
    .map((session) => [session.jadwal_id, session]));

  return schedules.map((schedule) => {
    const session = bySchedule.get(schedule.jadwal_id);
    return {
      jadwal_id: schedule.jadwal_id,
      siswa_id: schedule.siswa_id,
      siswa_nama: schedule.siswa.nama,
      jenis_les: session?.jenis_les || schedule.siswa.jenis_les,
      lokasi_les: session?.lokasi_les || schedule.siswa.lokasi_les,
      tarif: session?.tarif_dipakai ?? schedule.siswa.tarif,
      tarif_default: schedule.siswa.tarif,
      jam_mulai: schedule.jam_mulai,
      sesi_id: session?.sesi_id || null,
      bayar_id: session?.bayar_id || null,
      status: session?.status || '',
      catatan: session?.catatan || '',
    };
  });
};

exports.saveAttendance = async (tutorId, payload) => {
  const items = Array.isArray(payload) ? payload : [payload];
  return prisma.$transaction(async (tx) => {
    const generateSesiId = createIdGenerator('sesi', tx);
    const results = [];

    for (const item of items) {
      const schedule = await tx.jadwal.findFirst({
        where: { jadwal_id: item.jadwal_id, tutor_id: tutorId, aktif: true },
        select: { siswa_id: true },
      });
      if (!schedule) {
        throw new AppError('Jadwal tidak ditemukan atau bukan milik akun tutor ini.', 403, 'FORBIDDEN');
      }

      results.push(await saveOne(tx, {
        ...item,
        siswa_id: schedule.siswa_id,
        tutor_id: tutorId,
      }, generateSesiId));
    }

    return results;
  }, { timeout: 30000 });
};

exports.saveExtraAttendance = async (tutorId, item) => {
  const student = await prisma.siswa.findUnique({
    where: { siswa_id: item.siswa_id },
    select: { siswa_id: true, tutor_id: true, status: true },
  });
  if (!student || student.status !== 'Aktif') {
    throw new AppError('Siswa tidak ditemukan atau sudah nonaktif.', 404, 'STUDENT_NOT_FOUND');
  }
  if (student.tutor_id !== tutorId) {
    throw new AppError('Siswa ini bukan binaan akun tutor Anda.', 403, 'FORBIDDEN');
  }
  return saveOne(prisma, {
    ...item,
    jadwal_id: null,
    tutor_id: tutorId,
  });
};
