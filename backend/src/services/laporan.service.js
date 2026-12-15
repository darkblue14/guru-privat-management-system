const prisma = require('../config/prisma');
const { stringify } = require('csv-stringify/sync');
const AppError = require('../utils/AppError');

const SHORT_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

function parseMonth(monthStr) {
  const fallback = new Date().toISOString().slice(0, 7);
  const raw = monthStr || fallback;
  if (!/^\d{4}-\d{2}$/.test(raw)) {
    throw new AppError('Format bulan harus YYYY-MM.', 400, 'VALIDATION_ERROR');
  }
  const [year, month] = raw.split('-').map(Number);
  if (month < 1 || month > 12) {
    throw new AppError('Bulan tidak valid.', 400, 'VALIDATION_ERROR');
  }
  return { year, month, key: raw };
}

function buildMonthRange(periode, bulan) {
  const anchor = parseMonth(bulan);
  const end = new Date(Date.UTC(anchor.year, anchor.month, 1));
  const monthsCount = periode === '3m' ? 3 : periode === '12m' ? 12 : 6;

  // Grafik bulanan selalu menampilkan rentang multi-bulan (default 6 bulan) agar tren terbaca
  const chartStart = new Date(Date.UTC(anchor.year, anchor.month - monthsCount, 1));
  const dataStart = periode === 'bulan'
    ? new Date(Date.UTC(anchor.year, anchor.month - 1, 1))
    : chartStart;

  const buckets = [];
  for (let i = monthsCount - 1; i >= 0; i -= 1) {
    const dt = new Date(Date.UTC(anchor.year, anchor.month - 1 - i, 1));
    const y = dt.getUTCFullYear();
    const m = dt.getUTCMonth() + 1;
    const key = `${y}-${String(m).padStart(2, '0')}`;
    buckets.push({
      bulan: key,
      label: SHORT_MONTHS[m - 1],
      tahun: y,
      pemasukan: 0,
      estimasi: 0,
      sesi: 0,
      selected: periode === 'bulan' && key === anchor.key,
    });
  }

  return {
    anchor,
    dataStart,
    chartStart,
    end,
    buckets,
    selesaiIso: new Date(end.getTime() - 86400000).toISOString().slice(0, 10),
  };
}

function buildSessionWhere(q, start, end, includeStatus = true) {
  const and = [{ tanggal: { gte: start, lt: end } }];
  if (q.tutor_id) and.push({ tutor_id: q.tutor_id });
  if (includeStatus && q.status) and.push({ status: q.status });
  if (q.jenis_les) {
    and.push({ OR: [{ jenis_les: q.jenis_les }, { jenis_les: null, siswa: { jenis_les: q.jenis_les } }] });
  }
  if (q.lokasi_les) {
    and.push({ OR: [{ lokasi_les: q.lokasi_les }, { lokasi_les: null, siswa: { lokasi_les: q.lokasi_les } }] });
  }
  return { AND: and };
}

function buildPaymentWhere(q, start, end) {
  const siswa = {};
  if (q.tutor_id) siswa.tutor_id = q.tutor_id;
  if (q.jenis_les) siswa.jenis_les = q.jenis_les;
  if (q.lokasi_les) siswa.lokasi_les = q.lokasi_les;
  return {
    tanggal_bayar: { gte: start, lt: end },
    ...(Object.keys(siswa).length ? { siswa } : {}),
  };
}

function mapSessionRow(row) {
  return {
    sesi_id: row.sesi_id,
    tanggal: row.tanggal,
    siswa_id: row.siswa_id,
    nama_siswa: row.siswa?.nama || row.siswa_id,
    tutor_id: row.tutor_id,
    nama_tutor: row.tutor?.nama || row.tutor_id,
    jenis_les: row.jenis_les || row.siswa?.jenis_les || '-',
    lokasi_les: row.lokasi_les || row.siswa?.lokasi_les || '-',
    status: row.status,
    pemasukan: row.status === 'Hadir' ? row.tarif_dipakai : 0,
    tarif_dipakai: row.tarif_dipakai,
    sudah_dibayar: Boolean(row.bayar_id),
  };
}

exports.getReport = async (q = {}) => {
  const periode = q.periode || '6m';
  const page = Number(q.page) || 1;
  const limit = Number(q.limit) || 15;
  const { anchor, dataStart, chartStart, end, buckets, selesaiIso } = buildMonthRange(periode, q.bulan);

  const sessionWhereAllStatus = buildSessionWhere(q, dataStart, end, false);
  const sessionWhereFiltered = buildSessionWhere(q, dataStart, end, true);
  const chartSessionWhere = buildSessionWhere(q, chartStart, end, false);
  const chartPaymentWhere = buildPaymentWhere(q, chartStart, end);

  const [kpiSessions, chartSessions, chartPayments, detailRows, totalDetail] = await Promise.all([
    prisma.sesi.findMany({
      where: sessionWhereAllStatus,
      select: { status: true, tarif_dipakai: true },
    }),
    prisma.sesi.findMany({
      where: chartSessionWhere,
      select: { tanggal: true, status: true, tarif_dipakai: true },
    }),
    prisma.pembayaran.findMany({
      where: chartPaymentWhere,
      select: { tanggal_bayar: true, nominal: true },
    }),
    prisma.sesi.findMany({
      where: sessionWhereFiltered,
      include: {
        siswa: { select: { nama: true, jenis_les: true, lokasi_les: true } },
        tutor: { select: { nama: true } },
      },
      orderBy: [{ tanggal: 'desc' }, { created_at: 'desc' }],
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.sesi.count({ where: sessionWhereFiltered }),
  ]);

  const bucketByKey = new Map(buckets.map((b) => [b.bulan, b]));
  for (const p of chartPayments) {
    const key = new Date(p.tanggal_bayar).toISOString().slice(0, 7);
    const b = bucketByKey.get(key);
    if (b) b.pemasukan += p.nominal;
  }
  for (const s of chartSessions) {
    if (s.status !== 'Hadir') continue;
    const key = new Date(s.tanggal).toISOString().slice(0, 7);
    const b = bucketByKey.get(key);
    if (b) {
      b.estimasi += s.tarif_dipakai;
      b.sesi += 1;
    }
  }

  const totalPemasukan = periode === 'bulan'
    ? (bucketByKey.get(anchor.key)?.pemasukan || 0)
    : buckets.reduce((sum, b) => sum + b.pemasukan, 0);

  const sesiHadir = kpiSessions.filter((s) => s.status === 'Hadir');
  const sesiIzin = kpiSessions.filter((s) => s.status === 'Izin').length;
  const sesiLibur = kpiSessions.filter((s) => s.status === 'Libur').length;
  const estimasiSesi = sesiHadir.reduce((sum, s) => sum + s.tarif_dipakai, 0);
  const kehadiranPersen = kpiSessions.length
    ? Number(((sesiHadir.length / kpiSessions.length) * 100).toFixed(1))
    : 0;

  return {
    periode: {
      mode: periode,
      mulai: dataStart.toISOString().slice(0, 10),
      selesai: selesaiIso,
      bulan_terpilih: periode === 'bulan' ? anchor.key : null,
    },
    kpi: {
      total_pemasukan: totalPemasukan,
      estimasi_sesi: estimasiSesi,
      total_sesi: q.status ? totalDetail : kpiSessions.length,
      sesi_hadir: sesiHadir.length,
      sesi_izin: sesiIzin,
      sesi_libur: sesiLibur,
      kehadiran_persen: kehadiranPersen,
    },
    grafik_bulanan: buckets,
    detail_sesi: detailRows.map(mapSessionRow),
    meta: {
      page,
      limit,
      total: totalDetail,
      total_pages: Math.max(1, Math.ceil(totalDetail / limit)),
    },
  };
};

exports.exportCsv = async (q = {}) => {
  const periode = q.periode || '6m';
  const { dataStart, end } = buildMonthRange(periode, q.bulan);
  const where = buildSessionWhere(q, dataStart, end, true);
  const rows = await prisma.sesi.findMany({
    where,
    include: {
      siswa: { select: { nama: true, jenis_les: true, lokasi_les: true } },
      tutor: { select: { nama: true } },
    },
    orderBy: [{ tanggal: 'desc' }, { created_at: 'desc' }],
  });

  const records = rows.map((raw) => {
    const r = mapSessionRow(raw);
    return {
      tanggal: new Date(r.tanggal).toISOString().slice(0, 10),
      murid: r.nama_siswa,
      tutor: r.nama_tutor,
      jenis_les: r.jenis_les,
      lokasi: r.lokasi_les === 'Rumah' ? 'Di Tempat Pelajar' : 'Di Tempat Les',
      status: r.status,
      pemasukan: r.pemasukan,
      status_bayar: r.status !== 'Hadir' ? '-' : r.sudah_dibayar ? 'Lunas' : 'Belum bayar',
    };
  });

  return stringify(records, { header: true, bom: true, delimiter: ';', record_delimiter: '\r\n' });
};
