const Joi = require('joi');
exports.predictFee = Joi.object({
  jenis_les: Joi.string().valid('Calistung','Mapel').required(),
  lokasi_les: Joi.string().valid('Tempat','Rumah').required(),
  wilayah: Joi.string().trim().min(2).max(100).required(),
  durasi_menit: Joi.number().integer().valid(30,45,60,90).required(),
  jarak_km: Joi.number().min(0).max(50).allow(null).optional(),
}).custom((v, helpers) => {
  if (v.jenis_les === 'Calistung' && ![30,45].includes(v.durasi_menit)) return helpers.error('any.invalid', { message: 'Durasi Calistung hanya 30 atau 45 menit.' });
  if (v.jenis_les === 'Mapel' && ![45,60,90].includes(v.durasi_menit)) return helpers.error('any.invalid', { message: 'Durasi Mapel hanya 45, 60, atau 90 menit.' });
  return v;
}).messages({'any.invalid':'Kombinasi jenis les dan durasi tidak valid.'});
exports.summary = Joi.object({ periode_bulan: Joi.string().pattern(/^\d{4}-(0[1-9]|1[0-2])$/).required(), tutor_id: Joi.string().trim().optional().allow('',null) });
exports.history = Joi.object({ periode_bulan: Joi.string().pattern(/^\d{4}-(0[1-9]|1[0-2])$/).optional(), tutor_id: Joi.string().optional(), page: Joi.number().integer().min(1).default(1), limit: Joi.number().integer().min(1).max(50).default(10) });
