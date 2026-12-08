const jwt = require('jsonwebtoken');
const AppError = require('../utils/AppError');

const cookieName = 'gp_session';

function getToken(req) {
  const cookie = (req.headers.cookie || '')
    .split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${cookieName}=`));

  return cookie ? cookie.slice(cookieName.length + 1) : null;
}

function getSecret() {
  const secret = process.env.AUTH_TOKEN_SECRET;
  if (!secret || Buffer.byteLength(secret) < 32) {
    throw new AppError('Konfigurasi autentikasi server belum valid.', 500, 'AUTH_CONFIG_ERROR');
  }
  return secret;
}

function requireAuth(req, res, next) {
  try {
    const token = getToken(req);
    if (!token) throw new AppError('Silakan login untuk melanjutkan.', 401, 'UNAUTHORIZED');

    const payload = jwt.verify(token, getSecret(), { algorithms: ['HS256'] });
    req.user = {
      id: payload.sub,
      email: payload.email,
      name: payload.name,
      role: payload.role,
      tutor_id: payload.tutor_id || null,
    };
    next();
  } catch (error) {
    if (error instanceof AppError) return next(error);
    return next(new AppError('Sesi tidak valid atau sudah berakhir. Silakan login kembali.', 401, 'UNAUTHORIZED'));
  }
}

requireAuth.cookieName = cookieName;
requireAuth.getSecret = getSecret;
module.exports = requireAuth;
