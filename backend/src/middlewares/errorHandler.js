const { failure } = require('../utils/apiResponse');
module.exports = (err, req, res, next) => {
  if (res.headersSent) return next(err);
  const status = err.statusCode || (err.code === 'P2002' ? 409 : err.code === 'P2025' ? 404 : 500);
  const code = err.code && /^P\d+$/.test(err.code) ? (status === 409 ? 'DUPLICATE_DATA' : 'DATA_ERROR') : (err.code || 'INTERNAL_ERROR');
  if (status >= 500) {
    console.error('[api-error]', {
      method: req.method,
      path: req.path,
      name: err.name,
      code: err.code,
      message: err.message,
    });
  }
  const message = status === 500 ? 'Terjadi kesalahan pada server.' : err.message;
  failure(res, status, code, message, err.errors);
};
