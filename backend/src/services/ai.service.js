const crypto = require('crypto');
const axios = require('axios');
const prisma = require('../config/prisma');
const env = require('../config/env');
const AppError = require('../utils/AppError');
const dashboard = require('./dashboard.service');

const http = axios.create({ baseURL: env.aeApiBaseUrl, timeout: 12000, headers: { 'Content-Type': 'application/json' } });
const fingerprint = (payload) => crypto.createHash('sha256').update(JSON.stringify(payload)).digest('hex').slice(0, 64);
const rupiah = (n) => `Rp ${Number(n || 0).toLocaleString('id-ID')}`;

async function summary({ periode_bulan, tutor_id }) {
  const data = await dashboard.getSummary({ bulan: periode_bulan, tutor_id });
  const input = {
    total_pemasukan: data.kpi.pemasukan_bulan_ini,
    sesi_hadir: data.kpi.les_terlaksana,
    murid_aktif: data.meta.murid_aktif,
    top_kategori: [...data.breakdown.per_jenis_les].sort((a,b) => b.jumlah-a.jumlah)[0]?.jenis_les || null,
    tagihan_pending: data.meta.tagihan_pending,
  };
  const dataFingerprint = fingerprint({ periode_bulan, tutor_id: tutor_id || null, ...input });
  const cached = await prisma.aiSummaryHistory.findFirst({ where: { periode_bulan, filter_tutor_id: tutor_id || null, data_fingerprint: dataFingerprint }, orderBy: { created_at: 'desc' } });
  let summaryText; let providerStatus = 'mock';
  if (cached) {
    summaryText = cached.summary_text;
    providerStatus = cached.provider_status;
  } else if (env.aiMockMode) {
    summaryText = `Pada ${periode_bulan}, Guru Privat mencatat pemasukan ${rupiah(input.total_pemasukan)} dari ${input.sesi_hadir} sesi hadir. ${input.top_kategori || 'Belum ada'} menjadi kategori les terbanyak, dengan ${input.tagihan_pending} siswa aktif yang belum tercatat membayar pada periode ini.`;
  } else {
    try {
      const response = await http.post('/ai-summary', input);
      summaryText = response.data?.summary_text;
      if (!summaryText) throw new Error('Respons AI tidak memiliki summary_text.');
      providerStatus = 'success';
    } catch (error) {
      summaryText = `Ringkasan cadangan ${periode_bulan}: pemasukan tercatat ${rupiah(input.total_pemasukan)} dengan ${input.sesi_hadir} sesi hadir. ${input.tagihan_pending} siswa aktif belum tercatat membayar pada periode ini. Periksa rincian transaksi untuk memastikan tindak lanjut.`;
      providerStatus = 'fallback';
    }
  }
  const history = await prisma.aiSummaryHistory.create({ data: { periode_bulan, filter_tutor_id: tutor_id || null, total_pemasukan: input.total_pemasukan, sesi_hadir: input.sesi_hadir, murid_aktif: input.murid_aktif, top_kategori: input.top_kategori, tagihan_pending: input.tagihan_pending, summary_text: summaryText, provider_status: providerStatus, data_fingerprint: dataFingerprint } });
  return { summary_text: summaryText, provider_status: providerStatus, cached: Boolean(cached), history_id: history.id, metrics: input };
}

async function predictFee(payload) {
  const body = { ...payload };
  if (body.lokasi_les === 'Tempat') { body.wilayah = 'Tegalglagah'; body.jarak_km = 0; }
  if (body.lokasi_les === 'Rumah' && body.wilayah === 'Tegalglagah') body.jarak_km = 1.5;
  if (env.aiMockMode) {
    const area = body.lokasi_les === 'Tempat' || /tegalglagah/i.test(body.wilayah) ? 'Tegalglagah' : 'Luar';
    const tariff = await prisma.tarif.findFirst({ where: { jenis_les: body.jenis_les, lokasi_les: body.lokasi_les, area } });
    if (!tariff) throw new AppError('Tarif acuan belum tersedia untuk kombinasi pilihan tersebut.', 404, 'TARIFF_NOT_FOUND');
    const recommended = Math.round(((tariff.harga_min + tariff.harga_max) / 2) / 1000) * 1000;
    return { status: 'success', area_kategori: area, recommended_fee: recommended, range_min: tariff.harga_min, range_max: tariff.harga_max, paket_8x: recommended * 8, paket_12x: recommended * 12, currency: 'IDR', explanation: `Estimasi tarif mock untuk ${body.jenis_les} ${body.lokasi_les.toLowerCase()} (${area}, ${body.durasi_menit} menit).` };
  }
  try {
    const response = await http.post('/predict-fee', body);
    return response.data;
  } catch (error) {
    throw new AppError('Layanan estimasi tarif belum tersedia. Silakan coba kembali beberapa saat atau gunakan Master Tarif.', 503, 'AI_SERVICE_UNAVAILABLE');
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
