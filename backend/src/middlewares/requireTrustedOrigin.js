const AppError = require('../utils/AppError');

const safeMethods = new Set(['GET', 'HEAD', 'OPTIONS']);

module.exports = (req, res, next) => {
  if (safeMethods.has(req.method)) return next();

  const origin = req.get('origin');
  const allowedOrigins = (process.env.FRONTEND_ORIGIN || 'http://localhost:5173,http://localhost:4173')
    .split(',')
    .map((value) => value.trim());

  if (!origin || !allowedOrigins.includes(origin)) {
    return next(new AppError('Asal permintaan tidak diizinkan.', 403, 'FORBIDDEN_ORIGIN'));
  }

  next();
};
