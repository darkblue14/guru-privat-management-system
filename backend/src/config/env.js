require('dotenv').config();
const frontendOrigins = (process.env.FRONTEND_ORIGIN || 'http://localhost:5173,http://localhost:4173')
  .split(',')
  .map((origin) => origin.trim())
  .map((origin) => origin.replace(/\/+$/, ''))
  .filter(Boolean);

module.exports = {
  port: Number(process.env.PORT || 5000),
  nodeEnv: process.env.NODE_ENV || 'development',
  frontendOrigins,
  cookieSecure: process.env.COOKIE_SECURE
    ? process.env.COOKIE_SECURE.toLowerCase() === 'true'
    : (process.env.NODE_ENV || 'development') === 'production',
  cookieSameSite: process.env.COOKIE_SAME_SITE
    || ((process.env.NODE_ENV || 'development') === 'production' ? 'none' : 'lax'),
  aeApiBaseUrl: process.env.AE_API_BASE_URL || '',
  aiApiSecret: process.env.AI_API_SECRET || '',
  aiMockMode: process.env.AI_MOCK_MODE !== 'false',
};
