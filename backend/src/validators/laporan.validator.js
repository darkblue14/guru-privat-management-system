const Joi = require('joi');

const query = Joi.object({
  periode: Joi.string().valid('3m', '6m', '12m', 'bulan').default('6m'),
  bulan: Joi.string().pattern(/^\d{4}-\d{2}$/).optional().allow(''),
  tutor_id: Joi.string().trim().max(20).optional().allow(''),
  jenis_les: Joi.string().valid('Calistung', 'Mapel').optional().allow(''),
  lokasi_les: Joi.string().valid('Tempat', 'Rumah').optional().allow(''),
  status: Joi.string().valid('Hadir', 'Izin', 'Libur').optional().allow(''),
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(15),
});

exports.query = query;
