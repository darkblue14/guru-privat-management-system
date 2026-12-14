const prisma = require('../config/prisma');
const AppError = require('../utils/AppError');

const monthBounds = (month) => {
  if (!/^\d{4}-\d{2}$/.test(month || '')) throw new AppError('Parameter bulan harus berformat YYYY-MM.', 400, 'VALIDATION_ERROR');
  const [y, m] = month.split('-').map(Number);
  if (m < 1 || m > 12) throw new AppError('Bulan tidak valid.', 400, 'VALIDATION_ERROR');
  return { start: new Date(Date.UTC(y, m - 1, 1)), end: new Date(Date.UTC(y, m, 1)), year: y, month: m, days: new Date(Date.UTC(y, m, 0)).getUTCDate() };
};
const dayKey = (d) => new Date(d).toISOString().slice(0, 10);
const toMonth = (date) => date ? dayKey(date).slice(0, 7) : null;

async function getSummary(filters = {}) {
  const month = filters.bulan || new Date().toISOString().slice(0, 7);
  const { start, end, year, month: monthNo, days } = monthBounds(month);
  const tutorId = filters.tutor_id || undefined;
  const siswaWhere = { ...(tutorId ? { tutor_id: tutorId } : {}), ...(filters.jenis_les ? { jenis_les: filters.jenis_les } : {}), ...(filters.area ? { area: filters.area } : {}) };
  const [monthSessions, payments, students, tutors, previousPayments, latestSession, latestPayment] = await Promise.all([
    prisma.sesi.findMany({ where: { tanggal: { gte: start, lt: end }, ...(tutorId ? { tutor_id: tutorId } : {}), siswa: siswaWhere }, include: { siswa: true, tutor: true, jadwal: { select: { slot_waktu: true } } } }),
    prisma.pembayaran.findMany({ where: { tanggal_bayar: { gte: start, lt: end }, siswa: siswaWhere }, include: { siswa: true } }),
    prisma.siswa.findMany({ where: { ...siswaWhere, status: 'Aktif' }, select: { siswa_id: true, jenis_les: true, lokasi_les: true, tutor_id: true } }),
    prisma.tutor.findMany({ where: tutorId ? { tutor_id: tutorId } : { status: 'Aktif' }, select: { tutor_id: true, nama: true } }),
    prisma.pembayaran.aggregate({ where: { tanggal_bayar: { gte: new Date(Date.UTC(year, monthNo - 2, 1)), lt: start }, siswa: siswaWhere }, _sum: { nominal: true } }),
    prisma.sesi.findFirst({ where: { ...(tutorId ? { tutor_id: tutorId } : {}), siswa: siswaWhere }, orderBy: { tanggal: 'desc' }, select: { tanggal: true } }),
    prisma.pembayaran.findFirst({ where: { siswa: siswaWhere }, orderBy: { tanggal_bayar: 'desc' }, select: { tanggal_bayar: true } }),
  ]);

  const sessions = monthSessions.filter((session) => session.status === 'Hadir');
  const totalIncome = payments.reduce((sum, p) => sum + p.nominal, 0);
  const expectedIncome = sessions.reduce((sum, s) => sum + s.tarif_dipakai, 0);
  const latestSessionDate = sessions.reduce((latest, session) => !latest || session.tanggal > latest ? session.tanggal : latest, null);
  const weekStart = latestSessionDate ? new Date(latestSessionDate) : null;
  if (weekStart) {
    const weekday = (weekStart.getUTCDay() + 6) % 7;
    weekStart.setUTCDate(weekStart.getUTCDate() - weekday);
  }
  const uniqueWeeklyStudents = weekStart
    ? new Set(sessions.filter((session) => new Date(session.tanggal) >= weekStart).map((session) => session.siswa_id)).size
    : 0;
  const weekly = Array.from({ length: 5 }, (_, i) => ({
    minggu: `W${i + 1}`,
    pemasukan: payments.filter((payment) => Math.floor((new Date(payment.tanggal_bayar).getUTCDate() - 1) / 7) === i).reduce((sum, payment) => sum + payment.nominal, 0),
  }));
  const weekdays = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  const dailyMap = Object.fromEntries(['Senin','Selasa','Rabu','Kamis','Jumat','Sabtu','Minggu'].map(d => [d, 0]));
  sessions.forEach(s => { const d = weekdays[new Date(s.tanggal).getUTCDay()]; dailyMap[d] += 1; });
  const byTutor = tutors.map(t => ({ tutor_id: t.tutor_id, nama: t.nama, pemasukan: sessions.filter(s => s.tutor_id === t.tutor_id).reduce((n, s) => n + s.tarif_dipakai, 0) })).sort((a,b) => b.pemasukan-a.pemasukan);
  const typeBreakdown = ['Calistung','Mapel'].map(jenis => ({ jenis_les: jenis, jumlah: sessions.filter(s => (s.jenis_les || s.siswa.jenis_les) === jenis).length }));
  const locationBreakdown = ['Tempat','Rumah'].map(lokasi => ({ lokasi_les: lokasi, jumlah: sessions.filter(s => (s.lokasi_les || s.siswa.lokasi_les) === lokasi).length }));
  const attendanceBreakdown = ['Hadir', 'Izin', 'Libur'].map((status) => {
    const jumlah = monthSessions.filter((session) => session.status === status).length;
    return { status, jumlah, persentase: monthSessions.length ? Number(((jumlah / monthSessions.length) * 100).toFixed(1)) : 0 };
  });
  const areaIncome = ['Tegalglagah', 'Luar'].map((area) => ({
    area,
    pemasukan: payments.filter((payment) => payment.siswa.area === area).reduce((sum, payment) => sum + payment.nominal, 0),
  }));
  const slotBreakdown = ['Pagi', 'Siang', 'Sore', 'Malam'].map((slot) => ({
    slot_waktu: slot,
    jumlah: monthSessions.filter((session) => session.jadwal?.slot_waktu === slot).length,
  }));
  const paidStudentIds = new Set(payments.map(p => p.siswa_id));
  const tagihanPending = students.filter(s => !paidStudentIds.has(s.siswa_id)).length;
  const alerts = await getAlerts({ ...filters, bulan: month, tutor_id: tutorId });
  const dataDates = [...monthSessions.map((session) => session.tanggal), ...payments.map((payment) => payment.tanggal_bayar)].sort((a, b) => a - b);
  const latestAvailableDate = [latestSession?.tanggal, latestPayment?.tanggal_bayar].filter(Boolean).sort((a, b) => b - a)[0];
  return {
    periode_bulan: month,
    kpi: { pemasukan_bulan_ini: totalIncome, pemasukan_bulan_lalu: previousPayments._sum.nominal || 0, delta_pemasukan_vs_bulan_lalu: previousPayments._sum.nominal ? Number((((totalIncome - previousPayments._sum.nominal) / previousPayments._sum.nominal) * 100).toFixed(1)) : null, estimasi_pemasukan: expectedIncome, selisih_estimasi: expectedIncome - totalIncome, les_terlaksana: sessions.length, murid_minggu_ini: uniqueWeeklyStudents },
    grafik: { pemasukan_per_minggu: weekly, les_per_hari: Object.entries(dailyMap).map(([hari, jumlah]) => ({ hari, jumlah })) },
    breakdown: { per_tutor: byTutor, per_jenis_les: typeBreakdown, per_lokasi: locationBreakdown, per_area: areaIncome, per_kehadiran: attendanceBreakdown, per_slot_waktu: slotBreakdown },
    peringatan: alerts.slice(0, 5),
    meta: {
      tutor_aktif: tutors.length,
      murid_aktif: students.length,
      tagihan_pending: tagihanPending,
      total_peringatan: alerts.length,
      tanggal_data_mulai: dataDates.length ? dayKey(dataDates[0]) : null,
      tanggal_data_sampai: dataDates.length ? dayKey(dataDates[dataDates.length - 1]) : null,
      data_parsial: dataDates.length > 0 && dataDates[dataDates.length - 1] < new Date(Date.UTC(year, monthNo - 1, days)),
      bulan_terakhir_tersedia: toMonth(latestAvailableDate),
    }
  };
}

async function getAlerts(filters = {}) {
  const month = filters.bulan || new Date().toISOString().slice(0, 7);
  const { start, end } = monthBounds(month);
  const tutorId = filters.tutor_id || undefined;
  const siswaWhere = { ...(tutorId ? { tutor_id: tutorId } : {}), ...(filters.jenis_les ? { jenis_les: filters.jenis_les } : {}), ...(filters.area ? { area: filters.area } : {}) };
  const [payments, schedules, sessions, tariffs] = await Promise.all([
    prisma.pembayaran.findMany({ where: { tanggal_bayar: { gte: start, lt: end }, siswa: siswaWhere }, include: { siswa: true } }),
    prisma.jadwal.findMany({ where: { aktif: true, ...(tutorId ? { tutor_id: tutorId } : {}), siswa: siswaWhere }, include: { siswa: true, tutor: true } }),
    prisma.sesi.findMany({ where: { tanggal: { gte: start, lt: end }, ...(tutorId ? { tutor_id: tutorId } : {}), siswa: siswaWhere }, select: { jadwal_id: true, tanggal: true, siswa_id: true, tutor_id: true, status: true, tarif_dipakai: true, siswa: { select: { nama: true } } } }),
    prisma.tarif.findMany(),
  ]);
  const alerts = [];
  const paymentGroups = new Map();
  payments.forEach((payment) => {
    const key = [payment.siswa_id, payment.periode, payment.nominal, dayKey(payment.tanggal_bayar)].join(':');
    paymentGroups.set(key, [...(paymentGroups.get(key) || []), payment]);
  });
  for (const rows of paymentGroups.values()) {
    if (rows.length > 1) alerts.push({ type: 'PEMBAYARAN_GANDA', severity: 'warning', siswa_id: rows[0].siswa_id, nama_siswa: rows[0].siswa.nama, jumlah_transaksi: rows.length, message: `${rows[0].siswa.nama} memiliki transaksi pembayaran duplikat pada ${dayKey(rows[0].tanggal_bayar)}.` });
  }
  const expectedByStudent = new Map();
  const actualByStudent = new Map();
  sessions.filter((session) => session.status === 'Hadir').forEach((session) => {
    expectedByStudent.set(session.siswa_id, (expectedByStudent.get(session.siswa_id) || 0) + session.tarif_dipakai);
  });
  payments.forEach((payment) => {
    actualByStudent.set(payment.siswa_id, (actualByStudent.get(payment.siswa_id) || 0) + payment.nominal);
  });
  const studentsToReconcile = new Map(payments.map((payment) => [payment.siswa_id, payment.siswa]));
  sessions.forEach((session) => studentsToReconcile.set(session.siswa_id, session.siswa));
  for (const [siswaId, student] of studentsToReconcile) {
    const estimasi = expectedByStudent.get(siswaId) || 0;
    const aktual = actualByStudent.get(siswaId) || 0;
    if (estimasi !== aktual) {
      const status = aktual < estimasi ? 'Kurang Bayar' : 'Lebih Bayar';
      alerts.push({ type: 'SELISIH_TAGIHAN', severity: 'warning', siswa_id: siswaId, nama_siswa: student.nama, estimasi_tagihan: estimasi, nominal_aktual: aktual, selisih: aktual - estimasi, status, message: `${student.nama} ${status.toLowerCase()} sebesar Rp ${Math.abs(aktual - estimasi).toLocaleString('id-ID')} pada ${month}.` });
    }
  }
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
    const t = tariffs.find(x => x.jenis_les === p.siswa.jenis_les && x.lokasi_les === p.siswa.lokasi_les && x.area === p.siswa.area);
    if (t && (p.nominal < t.harga_min || p.nominal > t.harga_max * 12)) alerts.push({ type: 'NOMINAL_DI_LUAR_RENTANG', severity: 'warning', bayar_id: p.bayar_id, siswa_id: p.siswa_id, nominal: p.nominal, message: `Nominal pembayaran ${p.siswa.nama} perlu diperiksa terhadap referensi tarif.` });
  }
  const severityRank = { warning: 0, info: 1 };
  return alerts.sort((a, b) => severityRank[a.severity] - severityRank[b.severity]);
}
module.exports = { getSummary, getAlerts };
