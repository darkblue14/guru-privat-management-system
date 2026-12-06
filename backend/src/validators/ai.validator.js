const Joi = require('joi');
exports.predictFee = Joi.object({
  jenis_les: Joi.string().valid('Calistung', 'Mapel').required().messages({
    'any.only': 'Jenis les hanya boleh Calistung atau Mapel.',
    'any.required': 'Jenis les wajib dipilih.',
  }),
  lokasi_les: Joi.string().valid('Tempat', 'Rumah').required().messages({
    'any.only': 'Tempat belajar hanya boleh Tempat atau Rumah.',
    'any.required': 'Tempat belajar wajib dipilih.',
  }),
  durasi_menit: Joi.number().integer().when('jenis_les', {
    is: 'Calistung',
    then: Joi.valid(30, 45).messages({ 'any.only': 'Untuk Calistung, lama belajar hanya boleh 30 atau 45 menit.' }),
    otherwise: Joi.valid(45, 60, 90).messages({ 'any.only': 'Untuk Mapel, lama belajar hanya boleh 45, 60, atau 90 menit.' }),
  }).required().messages({ 'any.required': 'Lama belajar wajib dipilih.' }),
  jarak_km: Joi.number().when('lokasi_les', {
    is: 'Tempat',
    then: Joi.valid(0).messages({ 'any.only': 'Untuk les di Tempat, jarak harus 0.' }),
    otherwise: Joi.number().greater(0).max(20).required().messages({
      'number.greater': 'Untuk privat ke Rumah, perkiraan lama perjalanan wajib dipilih.',
      'number.max': 'Jarak maksimal yang didukung alat hitung adalah 20 km.',
      'any.required': 'Perkiraan lama perjalanan ke rumah siswa wajib dipilih.',
    }),
  }).required().messages({
    'any.required': 'Jarak perjalanan wajib dikirim.',
    'number.base': 'Jarak perjalanan harus berupa angka.',
  }),
});
exports.summary = Joi.object({ periode_bulan: Joi.string().pattern(/^\d{4}-(0[1-9]|1[0-2])$/).required(), tutor_id: Joi.string().trim().optional().allow('',null) });
exports.history = Joi.object({ periode_bulan: Joi.string().pattern(/^\d{4}-(0[1-9]|1[0-2])$/).optional(), tutor_id: Joi.string().optional(), page: Joi.number().integer().min(1).default(1), limit: Joi.number().integer().min(1).max(50).default(10) });
