const Joi = require('joi');
exports.summary = Joi.object({ bulan: Joi.string().pattern(/^\d{4}-(0[1-9]|1[0-2])$/).optional(), tutor_id: Joi.string().optional().allow(''), jenis_les: Joi.string().valid('Calistung','Mapel').optional(), area: Joi.string().trim().max(50).optional() });
exports.alerts = Joi.object({ bulan: Joi.string().pattern(/^\d{4}-(0[1-9]|1[0-2])$/).optional(), tutor_id: Joi.string().optional().allow(''), jenis_les: Joi.string().valid('Calistung','Mapel').optional(), area: Joi.string().trim().max(50).optional() });
