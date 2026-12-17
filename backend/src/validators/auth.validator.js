const Joi = require('joi');

const emailRule = Joi.string().trim().lowercase().email({ tlds: { allow: false } }).max(255).required().messages({
  'string.email': 'Format email tidak valid.',
  'any.required': 'Email wajib diisi.',
});

const passwordRule = Joi.string().min(12).max(72).custom((value, helpers) => {
  if (Buffer.byteLength(value) > 72) return helpers.error('string.maxBytes');
  return value;
}).required().messages({
  'string.min': 'Password minimal 12 karakter.',
  'string.max': 'Password maksimal 72 karakter.',
  'string.maxBytes': 'Password maksimal 72 byte.',
  'any.required': 'Password wajib diisi.',
});

exports.updateProfile = Joi.object({
  name: Joi.string().trim().min(2).max(120).required().messages({
    'string.min': 'Nama minimal 2 karakter.',
    'string.max': 'Nama maksimal 120 karakter.',
    'any.required': 'Nama wajib diisi.',
  }),
  email: emailRule,
  current_password: Joi.string().allow('', null).max(72).optional(),
});

exports.updatePassword = Joi.object({
  current_password: Joi.string().min(1).max(72).required().messages({
    'string.empty': 'Password saat ini wajib diisi.',
    'any.required': 'Password saat ini wajib diisi.',
  }),
  new_password: passwordRule,
  confirm_password: Joi.any().valid(Joi.ref('new_password')).required().messages({
    'any.only': 'Konfirmasi password tidak cocok dengan password baru.',
    'any.required': 'Konfirmasi password wajib diisi.',
  }),
});
