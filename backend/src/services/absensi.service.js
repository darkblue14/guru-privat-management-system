const prisma = require('../config/prisma');
const { createIdGenerator } = require('../utils/idGenerator');
const AppError = require('../utils/AppError');

const days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

exports.today = async ({ tanggal, tutor_id } = {}) => {
  const date = tanggal ? new Date(`${tanggal}T00:00:00.000Z`) : new Date();
  const day = days[date.getUTCDay()];
  const where = { aktif: true, hari: day, ...(tutor_id ? { tutor_id } : {}) };
  const schedules = await prisma.jadwal.findMany({
    where,
    include: { siswa: true, tutor: true },
    orderBy: { jam_mulai: 'asc' },
  });
  const sessions = await prisma.sesi.findMany({
    where: { tanggal: date, ...(tutor_id ? { tutor_id } : {}) },
  });
  const bySchedule = new Map(sessions.filter((session) => session.jadwal_id)
    .map((session) => [session.jadwal_id, session]));

  return schedules.map((schedule) => ({
    jadwal_id: schedule.jadwal_id,
    siswa_id: schedule.siswa_id,
    siswa_nama: schedule.siswa.nama,
    jenis_les: schedule.siswa.jenis_les,
    lokasi_les: schedule.siswa.lokasi_les,
    tutor_id: schedule.tutor_id,
    tutor_nama: schedule.tutor.nama,
    jam_mulai: schedule.jam_mulai,
    tarif: schedule.siswa.tarif,
    sesi: bySchedule.get(schedule.jadwal_id) || null,
  }));
};

async function saveOne(tx, item, generateSesiId = createIdGenerator('sesi', tx)) {
  const student = await tx.siswa.findUnique({ where: { siswa_id: item.siswa_id } });
  if (!student || student.status !== 'Aktif') {
    throw new AppError(`Siswa ${item.siswa_id} tidak ditemukan atau nonaktif.`, 400, 'INVALID_STUDENT');
  }

  const tutor = await tx.tutor.findUnique({ where: { tutor_id: item.tutor_id } });
  if (!tutor || tutor.status !== 'Aktif') {
    throw new AppError(`Tutor ${item.tutor_id} tidak ditemukan atau nonaktif.`, 400, 'INVALID_TUTOR');
  }

  if (item.jadwal_id) {
    const schedule = await tx.jadwal.findUnique({ where: { jadwal_id: item.jadwal_id } });
    if (!schedule || schedule.siswa_id !== item.siswa_id || schedule.tutor_id !== item.tutor_id) {
      throw new AppError('Jadwal tidak sesuai dengan siswa dan tutor.', 400, 'INVALID_SCHEDULE');
    }
  }

  const tanggal = new Date(`${item.tanggal}T00:00:00.000Z`);
  const existing = item.sesi_id
    ? await tx.sesi.findUnique({ where: { sesi_id: item.sesi_id } })
    : await tx.sesi.findFirst({
      where: { tanggal, siswa_id: item.siswa_id, jadwal_id: item.jadwal_id || null },
    });
  if (existing?.bayar_id) {
    throw new AppError('Sesi ini sudah dibayar sehingga absensinya tidak dapat diubah.', 409, 'SESSION_ALREADY_PAID');
  }
  const data = {
    jadwal_id: item.jadwal_id || null,
    siswa_id: item.siswa_id,
    tutor_id: item.tutor_id,
    tanggal,
    status: item.status,
    tarif_dipakai: item.tarif_dipakai ?? existing?.tarif_dipakai ?? student.tarif,
    jenis_les: item.jenis_les ?? existing?.jenis_les ?? student.jenis_les,
    lokasi_les: item.lokasi_les ?? existing?.lokasi_les ?? student.lokasi_les,
    catatan: item.catatan || null,
  };

  return existing
    ? tx.sesi.update({ where: { sesi_id: existing.sesi_id }, data })
    : tx.sesi.create({ data: { sesi_id: await generateSesiId(), ...data } });
}
exports.saveOne = saveOne;

exports.save = async (payload) => {
  const items = Array.isArray(payload) ? payload : [payload];
  return prisma.$transaction(async (tx) => {
    const generateSesiId = createIdGenerator('sesi', tx);
    const results = [];
    for (const item of items) {
      results.push(await saveOne(tx, item, generateSesiId));
    }
    return results;
  }, { timeout: 30000 });
};

exports.extra = async (item) => saveOne(prisma, { ...item, jadwal_id: null });
