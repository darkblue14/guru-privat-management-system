const crypto = require('crypto');
const axios = require('axios');
const prisma = require('../config/prisma');
const env = require('../config/env');
const AppError = require('../utils/AppError');
const dashboard = require('./dashboard.service');

const http = axios.create({
  baseURL: env.aeApiBaseUrl,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
    ...(env.aiApiSecret ? { 'X-API-Key': env.aiApiSecret } : {}),
  },
});
const fingerprint = (payload) => crypto.createHash('sha256').update(JSON.stringify(payload)).digest('hex').slice(0, 64);
const rupiah = (n) => `Rp ${Number(n || 0).toLocaleString('id-ID')}`;

async function summary({ periode_bulan, tutor_id }) {
  const data = await dashboard.getSummary({ bulan: periode_bulan, tutor_id });
  const filterTutor = tutor_id
    ? data.breakdown.per_tutor.find((tutor) => tutor.tutor_id === tutor_id)?.nama || 'Tutor terpilih'
    : 'Semua Tutor';
  const topCategory = data.breakdown.per_jenis_les
    .filter((category) => category.jumlah > 0)
    .sort((a, b) => b.jumlah - a.jumlah)[0]?.jenis_les || null;
  const input = {
    total_pemasukan: data.kpi.pemasukan_bulan_ini,
    sesi_hadir: data.kpi.les_terlaksana,
    murid_aktif: data.meta.murid_aktif,
    top_kategori: topCategory,
    tagihan_pending: data.meta.tagihan_pending,
    estimasi_pemasukan: data.kpi.estimasi_pemasukan,
    pemasukan_bulan_lalu: data.kpi.pemasukan_bulan_lalu,
    periode: periode_bulan,
    filter_tutor: filterTutor,
  };
  const dataFingerprint = fingerprint({ periode_bulan, tutor_id: tutor_id || null, ...input });
  const cached = await prisma.aiSummaryHistory.findFirst({ where: { periode_bulan, filter_tutor_id: tutor_id || null, data_fingerprint: dataFingerprint }, orderBy: { created_at: 'desc' } });
  let summaryText; let providerStatus = 'mock';
  if (cached) {
    summaryText = cached.summary_text;
    providerStatus = cached.provider_status;
  } else if (env.aiMockMode) {
    const perubahan = input.pemasukan_bulan_lalu
      ? `${input.total_pemasukan >= input.pemasukan_bulan_lalu ? 'naik' : 'turun'} ${Math.abs((((input.total_pemasukan - input.pemasukan_bulan_lalu) / input.pemasukan_bulan_lalu) * 100)).toFixed(1)}% dibanding bulan lalu`
      : 'belum ada pembanding dari bulan lalu';
    summaryText = `Pada ${periode_bulan} (${filterTutor}), tercatat pemasukan ${rupiah(input.total_pemasukan)} dari ${input.sesi_hadir} sesi hadir, ${perubahan}. Estimasi pemasukan sesi ${rupiah(input.estimasi_pemasukan)}; ${input.top_kategori || 'Belum ada'} menjadi kategori terbanyak. Ada ${input.tagihan_pending} siswa aktif yang belum tercatat membayar.`;
  } else {
    try {
      const response = await http.post('/ai-summary', input);
      const generatedSummary = response.data?.summary_text;
      if (typeof generatedSummary !== 'string' || !generatedSummary.trim()) {
        throw new Error('Respons AI tidak memiliki summary_text.');
      }
      summaryText = generatedSummary.replace(/\*\*/g, '').trim();
      providerStatus = 'success';
    } catch (error) {
      console.error('AE summary failed; returning database-based fallback.', { status: error.response?.status || null, code: error.code || null });
      summaryText = `Ringkasan Data Sistem untuk ${periode_bulan} (${filterTutor}): pemasukan ${rupiah(input.total_pemasukan)} dari ${input.sesi_hadir} sesi hadir, dengan estimasi ${rupiah(input.estimasi_pemasukan)}. Pemasukan bulan lalu ${rupiah(input.pemasukan_bulan_lalu)}; ${input.tagihan_pending} siswa aktif belum tercatat membayar.`;
      providerStatus = 'fallback';
    }
  }
  const history = cached || await prisma.aiSummaryHistory.create({ data: { periode_bulan, filter_tutor_id: tutor_id || null, total_pemasukan: input.total_pemasukan, sesi_hadir: input.sesi_hadir, murid_aktif: input.murid_aktif, top_kategori: input.top_kategori, tagihan_pending: input.tagihan_pending, summary_text: summaryText, provider_status: providerStatus, data_fingerprint: dataFingerprint } });
  return { summary_text: summaryText, provider_status: providerStatus, cached: Boolean(cached), history_id: history.id, metrics: input };
}

async function predictFee(payload) {
  const body = payload;
  if (env.aiMockMode) {
    const area = body.lokasi_les === 'Tempat' || body.jarak_km <= 3 ? 'Tegalglagah' : 'Luar';
    const tariff = await prisma.tarif.findFirst({ where: { jenis_les: body.jenis_les, lokasi_les: body.lokasi_les, area } });
    if (!tariff) throw new AppError('Tarif acuan belum tersedia untuk kombinasi pilihan tersebut.', 404, 'TARIFF_NOT_FOUND');
    let recommended = tariff.harga_min;
    if (tariff.harga_max > tariff.harga_min) {
      const [durationMin, durationMax] = tariff.durasi_menit.split('-').map(Number);
      const durationScore = Math.max(0, Math.min(1, (body.durasi_menit - durationMin) / (durationMax - durationMin)));
      const distanceScore = Math.max(0, Math.min(1, (body.jarak_km - 3) / 13));
      const score = durationScore * 0.2 + distanceScore * 0.8;
      recommended = Math.min(tariff.harga_max, Math.max(tariff.harga_min, Math.round((tariff.harga_min + (tariff.harga_max - tariff.harga_min) * score) / 5000) * 5000));
    }
    return {
      status: 'success',
      recommended_fee: recommended,
      range_min: tariff.harga_min,
      range_max: tariff.harga_max,
      paket_8x: recommended * 8,
      paket_12x: recommended * 12,
      currency: 'IDR',
      explanation: body.lokasi_les === 'Tempat'
        ? `Tarif tetap simulasi untuk les di tempat, durasi standar ${body.durasi_menit} menit.`
        : `Saran tarif simulasi untuk ${body.jenis_les} selama ${body.durasi_menit} menit dengan perjalanan ${body.jarak_km} km sekali jalan.`,
    };
  }
  try {
    const response = await http.post('/predict-fee', body);
    return response.data;
  } catch (error) {
    const status = error.response?.status;
    if (status === 401) {
      console.error('AE rejected the API key; verify the server-side AI_API_SECRET configuration.');
      throw new AppError('Layanan estimasi tarif belum tersedia. Silakan coba kembali atau tanyakan Master Tarif.', 503, 'AI_SERVICE_UNAVAILABLE');
    }
    if (status === 422) {
      throw new AppError('Pilihan estimasi tarif tidak dapat diproses. Periksa kembali jenis les, durasi, dan jarak.', 422, 'AI_INVALID_INPUT');
    }
    if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') {
      throw new AppError('Permintaan estimasi tarif melewati batas waktu 30 detik. Silakan coba kembali.', 503, 'AI_SERVICE_UNAVAILABLE');
    }
    console.error('AE fee prediction request failed.', { status: status || null, code: error.code || null });
    throw new AppError('Layanan estimasi tarif belum tersedia. Silakan coba kembali atau gunakan Master Tarif.', 503, 'AI_SERVICE_UNAVAILABLE');
  }
}

async function history({ periode_bulan, tutor_id, page = 1, limit = 10 }) {
  const where = { ...(periode_bulan ? { periode_bulan } : {}), ...(tutor_id ? { filter_tutor_id: tutor_id } : {}) };
  const [items, total] = await Promise.all([
    prisma.aiSummaryHistory.findMany({ where, orderBy: { created_at: 'desc' }, skip: (page - 1) * limit, take: limit }),
    prisma.aiSummaryHistory.count({ where }),
  ]);
  return { items, meta: { page, limit, total, total_pages: Math.ceil(total / limit) } };
}
module.exports = { summary, predictFee, history };
