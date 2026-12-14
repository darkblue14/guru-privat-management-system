const Joi = require('joi');

const item = Joi.object({
  sesi_id: Joi.string().trim().max(20).optional(),
  jadwal_id: Joi.string().trim().max(20).allow(null).optional(),
  siswa_id: Joi.string().trim().required(),
  tutor_id: Joi.string().trim().required(),
  tanggal: Joi.string().pattern(/^\d{4}-\d{2}-\d{2}$/).required(),
  status: Joi.string().valid('Hadir', 'Izin', 'Libur').required(),
  tarif_dipakai: Joi.number().integer().min(1000).max(10000000).optional(),
  jenis_les: Joi.string().valid('Calistung', 'Mapel').optional(),
  lokasi_les: Joi.string().valid('Tempat', 'Rumah').optional(),
  catatan: Joi.string().allow('', null).max(500).optional(),
});

exports.listQuery = Joi.object({
  tanggal: Joi.string().pattern(/^\d{4}-\d{2}-\d{2}$/).optional(),
  tutor_id: Joi.string().optional(),
});
exports.save = Joi.alternatives().try(item, Joi.array().items(item).min(1).max(100));
exports.extra = item.keys({ jadwal_id: Joi.valid(null).default(null) });
