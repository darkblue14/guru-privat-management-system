const Joi = require('joi');

const isoDate = Joi.string().pattern(/^\d{4}-\d{2}-\d{2}$/).custom((value, helpers) => {
  const parsed = new Date(`${value}T00:00:00.000Z`);
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== value) return helpers.error('date.format');
  return value;
}).messages({ 'date.format': 'Tanggal tidak valid.', 'string.pattern.base': 'Format tanggal harus YYYY-MM-DD.' });

// Pembayaran dibuat dari sesi terpilih; nominal dihitung server.
exports.create = Joi.object({
  siswa_id: Joi.string().trim().required().messages({ 'any.required': 'Siswa wajib dipilih.' }),
  sesi_ids: Joi.array().items(Joi.string().trim().max(20)).unique().min(1).max(300).required().messages({
    'any.required': 'Pilih minimal satu sesi.',
    'array.min': 'Pilih minimal satu sesi.',
    'array.unique': 'Sesi tidak boleh dipilih lebih dari satu kali.',
  }),
  tanggal_bayar: isoDate.required(),
  metode: Joi.string().valid('Transfer', 'Cash').required(),
  dicatat_oleh: Joi.string().trim().min(2).max(30).optional(),
  catatan: Joi.string().allow('', null).max(500).optional(),
});

exports.unpaid = Joi.object({
  siswa_id: Joi.string().trim().required(),
  jenis_les: Joi.string().valid('Calistung', 'Mapel').optional().allow(''),
  mulai: isoDate.optional().allow(''),
  selesai: isoDate.optional().allow(''),
});

exports.calculate = Joi.object({
  siswa_id: Joi.string().required(),
  periode: Joi.string().valid('Bulanan', 'Harian').required(),
  bulan: Joi.string().pattern(/^\d{4}-\d{2}$/).when('periode', { is: 'Bulanan', then: Joi.required(), otherwise: Joi.optional() }),
});
