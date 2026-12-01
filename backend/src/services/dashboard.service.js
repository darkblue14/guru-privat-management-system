const prisma = require('../config/prisma');
const AppError = require('../utils/AppError');

const monthBounds = (month) => {
  if (!/^\d{4}-\d{2}$/.test(month || '')) throw new AppError('Parameter bulan harus berformat YYYY-MM.', 400, 'VALIDATION_ERROR');
  const [y, m] = month.split('-').map(Number);
  if (m < 1 || m > 12) throw new AppError('Bulan tidak valid.', 400, 'VALIDATION_ERROR');
  return { start: new Date(Date.UTC(y, m - 1, 1)), end: new Date(Date.UTC(y, m, 1)), year: y, month: m };
};
const dayKey = (d) => new Date(d).toISOString().slice(0, 10);

async function getSummary(filters = {}) {
  const month = filters.bulan || new Date().toISOString().slice(0, 7);
  const { start, end, year, month: monthNo } = monthBounds(month);
  const tutorId = filters.tutor_id || undefined;
  const siswaWhere = { ...(tutorId ? { tutor_id: tutorId } : {}), ...(filters.jenis_les ? { jenis_les: filters.jenis_les } : {}), ...(filters.area ? { alamat: { contains: filters.area, mode: 'insensitive' } } : {}) };
  const [sessions, payments, students, tutors, schedules, allMonthPayments, previousPayments, weekSessions] = await Promise.all([
    prisma.sesi.findMany({ where: { tanggal: { gte: start, lt: end }, status: 'Hadir', ...(tutorId ? { tutor_id: tutorId } : {}), siswa: siswaWhere }, include: { siswa: true, tutor: true } }),
    prisma.pembayaran.findMany({ where: { tanggal_bayar: { gte: start, lt: end }, siswa: siswaWhere }, include: { siswa: true } }),
    prisma.siswa.findMany({ where: { ...siswaWhere, status: 'Aktif' }, select: { siswa_id: true, jenis_les: true, lokasi_les: true, tutor_id: true } }),
    prisma.tutor.findMany({ where: tutorId ? { tutor_id: tutorId } : { status: 'Aktif' }, select: { tutor_id: true, nama: true } }),
    prisma.jadwal.findMany({ where: { aktif: true, ...(tutorId ? { tutor_id: tutorId } : {}), siswa: siswaWhere }, include: { siswa: true, tutor: true } }),
    prisma.pembayaran.findMany({ where: { tanggal_bayar: { gte: start, lt: end }, ...(tutorId ? { siswa: { tutor_id: tutorId } } : {}) }, select: { siswa_id: true, nominal: true, tanggal_bayar: true } }),
    prisma.pembayaran.aggregate({ where: { tanggal_bayar: { gte: new Date(Date.UTC(year, monthNo - 2, 1)), lt: start }, siswa: siswaWhere }, _sum: { nominal: true } }),
    prisma.sesi.findMany({ where: { tanggal: { gte: start, lt: end }, status: 'Hadir', ...(tutorId ? { tutor_id: tutorId } : {}), siswa: siswaWhere }, select: { tanggal: true, siswa_id: true } }),
  ]);

  const totalIncome = payments.reduce((sum, p) => sum + p.nominal, 0);
  const expectedIncome = sessions.reduce((sum, s) => sum + s.tarif_dipakai, 0);
  const uniqueWeeklyStudents = new Set(weekSessions.filter(s => new Date(s.tanggal) >= new Date(Date.now() - 7 * 86400000)).map(s => s.siswa_id)).size;
  const weekly = [0, 1, 2, 3].map((i) => ({ minggu: `W${i + 1}`, pemasukan: payments.filter(p => Math.min(3, Math.floor((new Date(p.tanggal_bayar).getUTCDate() - 1) / 7)) === i).reduce((s, p) => s + p.nominal, 0) }));
  const weekdays = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  const dailyMap = Object.fromEntries(['Senin','Selasa','Rabu','Kamis','Jumat','Sabtu','Minggu'].map(d => [d, 0]));
  sessions.forEach(s => { const d = weekdays[new Date(s.tanggal).getUTCDay()]; dailyMap[d] += 1; });
  const byTutor = tutors.map(t => ({ tutor_id: t.tutor_id, nama: t.nama, pemasukan: sessions.filter(s => s.tutor_id === t.tutor_id).reduce((n, s) => n + s.tarif_dipakai, 0) })).sort((a,b) => b.pemasukan-a.pemasukan);
  const typeBreakdown = ['Calistung','Mapel'].map(jenis => ({ jenis_les: jenis, jumlah: sessions.filter(s => s.siswa.jenis_les === jenis).length }));
  const locationBreakdown = ['Tempat','Rumah'].map(lokasi => ({ lokasi_les: lokasi, jumlah: sessions.filter(s => s.siswa.lokasi_les === lokasi).length }));
  const paidStudentIds = new Set(allMonthPayments.map(p => p.siswa_id));
  const tagihanPending = students.filter(s => !paidStudentIds.has(s.siswa_id)).length;
  const alerts = await getAlerts({ bulan: month, tutor_id: tutorId });
  return {
    periode_bulan: month,
    kpi: { pemasukan_bulan_ini: totalIncome, delta_pemasukan_vs_bulan_lalu: previousPayments._sum.nominal ? Number((((totalIncome - previousPayments._sum.nominal) / previousPayments._sum.nominal) * 100).toFixed(1)) : null, estimasi_pemasukan: expectedIncome, selisih_estimasi: expectedIncome - totalIncome, les_terlaksana: sessions.length, murid_minggu_ini: uniqueWeeklyStudents },
    grafik: { pemasukan_per_minggu: weekly, les_per_hari: Object.entries(dailyMap).map(([hari, jumlah]) => ({ hari, jumlah })) },
    breakdown: { per_tutor: byTutor, per_jenis_les: typeBreakdown, per_lokasi: locationBreakdown },
    peringatan: alerts.slice(0, 5), meta: { tutor_aktif: tutors.length, murid_aktif: students.length, tagihan_pending: tagihanPending }
  };
}

async function getAlerts(filters = {}) {
  const month = filters.bulan || new Date().toISOString().slice(0, 7);
  const { start, end } = monthBounds(month);
  const tutorId = filters.tutor_id || undefined;
  const [payments, schedules, sessions, tariffs] = await Promise.all([
    prisma.pembayaran.findMany({ where: { tanggal_bayar: { gte: start, lt: end }, ...(tutorId ? { siswa: { tutor_id: tutorId } } : {}) }, include: { siswa: true } }),
    prisma.jadwal.findMany({ where: { aktif: true, ...(tutorId ? { tutor_id: tutorId } : {}) }, include: { siswa: true, tutor: true } }),
    prisma.sesi.findMany({ where: { tanggal: { gte: start, lt: end }, ...(tutorId ? { tutor_id: tutorId } : {}) }, select: { jadwal_id: true, tanggal: true } }),
    prisma.tarif.findMany(),
  ]);
  const alerts = [];
  const paymentGroups = new Map();
  payments.forEach(p => { const k = p.siswa_id; paymentGroups.set(k, [...(paymentGroups.get(k) || []), p]); });
  for (const [siswaId, rows] of paymentGroups) if (rows.length > 1) alerts.push({ type: 'PEMBAYARAN_GANDA', severity: 'warning', siswa_id: siswaId, nama_siswa: rows[0].siswa.nama, jumlah_transaksi: rows.length, message: `${rows[0].siswa.nama} memiliki lebih dari satu pembayaran pada ${month}.` });
  const sessionKeys = new Set(sessions.filter(s => s.jadwal_id).map(s => `${s.jadwal_id}:${dayKey(s.tanggal)}`));
  const weekdayNames = ['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'];
  const now = new Date();
  for (const sch of schedules) {
    const d = new Date(start);
    while (d < end && d <= now) {
      if (weekdayNames[d.getUTCDay()] === sch.hari && !sessionKeys.has(`${sch.jadwal_id}:${dayKey(d)}`)) alerts.push({ type: 'JADWAL_TANPA_ABSENSI', severity: 'info', jadwal_id: sch.jadwal_id, siswa_id: sch.siswa_id, message: `Jadwal ${sch.siswa.nama} pada ${dayKey(d)} belum memiliki catatan sesi.` });
      d.setUTCDate(d.getUTCDate() + 1);
    }
  }
  for (const p of payments) {
    const area = /tegalglagah/i.test(p.siswa.alamat) ? 'Tegalglagah' : 'Luar';
    const t = tariffs.find(x => x.jenis_les === p.siswa.jenis_les && x.lokasi_les === p.siswa.lokasi_les && x.area === area);
    if (t && (p.nominal < t.harga_min || p.nominal > t.harga_max * 12)) alerts.push({ type: 'NOMINAL_DI_LUAR_RENTANG', severity: 'warning', bayar_id: p.bayar_id, siswa_id: p.siswa_id, nominal: p.nominal, message: `Nominal pembayaran ${p.siswa.nama} perlu diperiksa terhadap referensi tarif.` });
  }
  return alerts;
}
module.exports = { getSummary, getAlerts };
