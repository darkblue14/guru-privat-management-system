const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { createHash } = require('crypto');
const prisma = require('../config/prisma');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { success } = require('../utils/apiResponse');
const requireAuth = require('../middlewares/requireAuth');

const cookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
  path: '/api/v1',
  maxAge: 8 * 60 * 60 * 1000,
});

router.post('/login', asyncHandler(async (req, res) => {
  const body = req.body || {};
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body.password === 'string' ? body.password : '';

  if (!email || !password || email.length > 255 || Buffer.byteLength(password) > 72) {
    throw new AppError('Email atau password tidak valid.', 400, 'VALIDATION_ERROR');
  }

  const user = await prisma.appUser.findUnique({
    where: { email },
    include: { tutor: { select: { status: true } } },
  });
  const passwordMatches = user ? await bcrypt.compare(password, user.password_hash) : false;
  if (!user || !user.is_active || !passwordMatches || (user.role === 'TUTOR' && user.tutor?.status !== 'Aktif')) {
    throw new AppError('Email atau password salah.', 401, 'INVALID_CREDENTIALS');
  }

  const secret = requireAuth.getSecret();
  const token = jwt.sign(
    { email: user.email, name: user.name, role: user.role, tutor_id: user.tutor_id },
    secret,
    { algorithm: 'HS256', subject: user.id, expiresIn: '8h' },
  );
  res.cookie(requireAuth.cookieName, token, cookieOptions());
  success(res, {
    user: { id: user.id, name: user.name, email: user.email, role: user.role, tutor_id: user.tutor_id },
  }, 'Login berhasil');
}));

router.post('/register/tutor', asyncHandler(async (req, res) => {
  const body = req.body || {};
  const inviteCode = typeof body.invite_code === 'string' ? body.invite_code.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body.password === 'string' ? body.password : '';

  if (!inviteCode || inviteCode.length > 128 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    || email.length > 255 || password.length < 12 || Buffer.byteLength(password) > 72) {
    throw new AppError('Kode undangan, email, atau password tidak valid.', 400, 'VALIDATION_ERROR');
  }

  const tokenHash = createHash('sha256').update(inviteCode).digest('hex');
  const passwordHash = await bcrypt.hash(password, 12);
  const now = new Date();
  let user;
  try {
    user = await prisma.$transaction(async (tx) => {
      const invite = await tx.tutorInvite.findUnique({
        where: { token_hash: tokenHash },
        include: { tutor: { select: { nama: true, status: true } } },
      });
      if (!invite || invite.used_at || invite.expires_at <= now || invite.tutor.status !== 'Aktif') {
        throw new AppError('Kode undangan tidak valid, kedaluwarsa, atau sudah digunakan.', 400, 'INVALID_INVITE');
      }

      const existing = await tx.appUser.findFirst({
        where: { OR: [{ email }, { tutor_id: invite.tutor_id }] },
        select: { id: true },
      });
      if (existing) throw new AppError('Email sudah terdaftar atau tutor sudah memiliki akun.', 409, 'ACCOUNT_EXISTS');

      const claimed = await tx.tutorInvite.updateMany({
        where: { tutor_id: invite.tutor_id, token_hash: tokenHash, used_at: null, expires_at: { gt: now } },
        data: { used_at: now },
      });
      if (claimed.count !== 1) {
        throw new AppError('Kode undangan tidak valid, kedaluwarsa, atau sudah digunakan.', 400, 'INVALID_INVITE');
      }

      return tx.appUser.create({
        data: {
          name: invite.tutor.nama,
          email,
          password_hash: passwordHash,
          role: 'TUTOR',
          tutor_id: invite.tutor_id,
        },
        select: { id: true, name: true, email: true, role: true, tutor_id: true },
      });
    });
  } catch (error) {
    if (error.code === 'P2002') {
      throw new AppError('Email sudah terdaftar atau tutor sudah memiliki akun.', 409, 'ACCOUNT_EXISTS');
    }
    throw error;
  }

  success(res, { user }, 'Akun tutor berhasil dibuat. Silakan login.', 201);
}));

router.get('/me', requireAuth, (req, res) => {
  success(res, { user: req.user }, 'Sesi aktif');
});

router.post('/logout', (req, res) => {
  res.clearCookie(requireAuth.cookieName, { ...cookieOptions(), maxAge: undefined });
  success(res, null, 'Logout berhasil');
});

module.exports = router;
