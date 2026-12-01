const AppError = require('../utils/AppError');
module.exports = (schema, property = 'body') => (req, res, next) => {
  const { error, value } = schema.validate(req[property], { abortEarly: false, stripUnknown: true, convert: true });
  if (error) return next(new AppError('Input tidak valid. Periksa kembali field yang ditandai.', 400, 'VALIDATION_ERROR', error.details.map(d => ({ field: d.path.join('.'), message: d.message.replace(/\"/g, '') }))));
  req[property] = value; next();
};
