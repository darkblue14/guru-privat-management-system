const jwt = require('jsonwebtoken');
const AppError = require('../utils/AppError');

const cookieName = 'gp_session';

function getTokens(req) {
  return (req.headers.cookie || '')
    .split(';')
    .map((part) => part.trim())
    .filter((part) => part.startsWith(`${cookieName}=`))
    .map((part) => part.slice(cookieName.length + 1))
    .filter(Boolean);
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
    const tokens = getTokens(req);
    if (!tokens.length) throw new AppError('Silakan login untuk melanjutkan.', 401, 'UNAUTHORIZED');

    const secret = getSecret();
    const payloads = tokens
      .map((token) => {
        try {
          return jwt.verify(token, secret, { algorithms: ['HS256'] });
        } catch {
          return null;
        }
      })
      .filter(Boolean)
      .sort((a, b) => (b.iat || 0) - (a.iat || 0));

    const payload = payloads[0];
    if (!payload) throw new AppError('Sesi tidak valid atau sudah berakhir. Silakan login kembali.', 401, 'UNAUTHORIZED');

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
