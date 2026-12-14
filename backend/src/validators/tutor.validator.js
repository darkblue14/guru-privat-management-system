const Joi = require('joi');

const isoDate = Joi.string().pattern(/^\d{4}-\d{2}-\d{2}$/).custom((value, helpers) => {
  const parsed = new Date(`${value}T00:00:00.000Z`);
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== value) {
    return helpers.error('date.format');
  }
  return value;
}).messages({ 'date.format': 'Tanggal tidak valid.' });

const date = isoDate.required();

const attendanceItem = Joi.object({
  jadwal_id: Joi.string().trim().max(20).required(),
  tanggal: date,
  status: Joi.string().valid('Hadir', 'Izin', 'Libur').required(),
  tarif_dipakai: Joi.number().integer().min(1000).max(10000000).optional(),
  jenis_les: Joi.string().valid('Calistung', 'Mapel').optional(),
  lokasi_les: Joi.string().valid('Tempat', 'Rumah').optional(),
  catatan: Joi.string().allow('', null).max(500).optional(),
});

exports.attendanceQuery = Joi.object({ tanggal: isoDate.optional() });
exports.saveAttendance = Joi.alternatives().try(
  attendanceItem,
  Joi.array().items(attendanceItem).min(1).max(100),
);
exports.extraAttendance = Joi.object({
  siswa_id: Joi.string().trim().max(20).required(),
  tanggal: date,
  status: Joi.string().valid('Hadir', 'Izin', 'Libur').required(),
  tarif_dipakai: Joi.number().integer().min(1000).max(10000000).optional(),
  jenis_les: Joi.string().valid('Calistung', 'Mapel').optional(),
  lokasi_les: Joi.string().valid('Tempat', 'Rumah').optional(),
  catatan: Joi.string().allow('', null).max(500).optional(),
});
