const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { createHash } = require('crypto');
const prisma = require('../config/prisma');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { success } = require('../utils/apiResponse');
const requireAuth = require('../middlewares/requireAuth');
const validate = require('../middlewares/validateRequest');
const authValidator = require('../validators/auth.validator');
const env = require('../config/env');

router.use((req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
});

const cookieOptions = () => ({
  httpOnly: true,
  secure: env.cookieSecure,
  sameSite: env.cookieSameSite,
  path: '/',
  maxAge: 8 * 60 * 60 * 1000,
});

router.post('/invite/validate', asyncHandler(async (req, res) => {
  const inviteCode = typeof req.body?.invite_code === 'string' ? req.body.invite_code.trim().toUpperCase() : '';
  if (!inviteCode || inviteCode.length > 128) {
    throw new AppError('Kode undangan tidak valid.', 400, 'INVALID_INVITE');
  }

  const tokenHash = createHash('sha256').update(inviteCode).digest('hex');
  const invite = await prisma.tutorInvite.findFirst({
    where: { OR: [{ invite_code: inviteCode }, { token_hash: tokenHash }] },
    include: { tutor: { select: { status: true } } },
  });
  if (!invite || invite.used_at || invite.expires_at <= new Date() || invite.tutor.status !== 'Aktif') {
    throw new AppError('Kode undangan tidak valid, kedaluwarsa, atau sudah digunakan.', 400, 'INVALID_INVITE');
  }

  success(res, { valid: true }, 'Kode undangan valid');
}));

function issueSessionCookie(res, user) {
  const secret = requireAuth.getSecret();
  const token = jwt.sign(
    { email: user.email, name: user.name, role: user.role, tutor_id: user.tutor_id },
    secret,
    { algorithm: 'HS256', subject: user.id, expiresIn: '8h' },
  );
  res.cookie(requireAuth.cookieName, token, cookieOptions());
}

const safeUser = (user) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  role: user.role,
  tutor_id: user.tutor_id,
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

  issueSessionCookie(res, user);
  success(res, { user: safeUser(user) }, 'Login berhasil');
}));

router.post('/register/tutor', asyncHandler(async (req, res) => {
  const body = req.body || {};
  const inviteCode = typeof body.invite_code === 'string' ? body.invite_code.trim().toUpperCase() : '';
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body.password === 'string' ? body.password : '';

  if (!inviteCode || inviteCode.length > 128 || name.length < 1 || name.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    || email.length > 255 || password.length < 12 || Buffer.byteLength(password) > 72) {
    throw new AppError('Kode undangan, nama, email, atau password tidak valid.', 400, 'VALIDATION_ERROR');
  }

  const tokenHash = createHash('sha256').update(inviteCode).digest('hex');
  const passwordHash = await bcrypt.hash(password, 12);
  const now = new Date();
  let user;
  try {
    user = await prisma.$transaction(async (tx) => {
      const invite = await tx.tutorInvite.findFirst({
        where: { OR: [{ invite_code: inviteCode }, { token_hash: tokenHash }] },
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
          name,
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

router.get('/me', requireAuth, asyncHandler(async (req, res) => {
  const user = await prisma.appUser.findUnique({
    where: { id: req.user.id },
    select: { id: true, name: true, email: true, role: true, tutor_id: true, is_active: true },
  });
  if (!user || !user.is_active) {
    throw new AppError('Akun tidak ditemukan atau sudah dinonaktifkan.', 401, 'UNAUTHORIZED');
  }
  success(res, { user: safeUser(user) }, 'Sesi aktif');
}));

// Pengaturan profil (Admin & Tutor): ubah nama & email akun sendiri.
// Jika email berubah, wajib konfirmasi password saat ini.
router.patch('/profile', requireAuth, validate(authValidator.updateProfile), asyncHandler(async (req, res) => {
  const { name, email, current_password: currentPassword } = req.body;
  const user = await prisma.appUser.findUnique({ where: { id: req.user.id } });
  if (!user || !user.is_active) {
    throw new AppError('Akun tidak ditemukan.', 404, 'USER_NOT_FOUND');
  }

  const emailChanged = email !== user.email.toLowerCase();
  if (emailChanged) {
    if (!currentPassword) {
      throw new AppError('Masukkan password saat ini untuk mengonfirmasi perubahan email.', 400, 'PASSWORD_REQUIRED');
    }
    const matches = await bcrypt.compare(currentPassword, user.password_hash);
    if (!matches) {
      throw new AppError('Password saat ini tidak sesuai.', 400, 'INVALID_PASSWORD');
    }
    const duplicate = await prisma.appUser.findUnique({ where: { email }, select: { id: true } });
    if (duplicate && duplicate.id !== user.id) {
      throw new AppError('Email tersebut sudah digunakan oleh akun lain.', 409, 'EMAIL_EXISTS');
    }
  }

  let updated;
  try {
    updated = await prisma.appUser.update({
      where: { id: user.id },
      data: { name, email },
      select: { id: true, name: true, email: true, role: true, tutor_id: true },
    });
  } catch (error) {
    if (error.code === 'P2002') {
      throw new AppError('Email tersebut sudah digunakan oleh akun lain.', 409, 'EMAIL_EXISTS');
    }
    throw error;
  }

  issueSessionCookie(res, updated);
  success(res, { user: safeUser(updated) }, 'Profil akun berhasil diperbarui.');
}));

// Ubah password mandiri (Admin & Tutor)
router.patch('/password', requireAuth, validate(authValidator.updatePassword), asyncHandler(async (req, res) => {
  const { current_password: currentPassword, new_password: newPassword } = req.body;
  const user = await prisma.appUser.findUnique({ where: { id: req.user.id } });
  if (!user || !user.is_active) {
    throw new AppError('Akun tidak ditemukan.', 404, 'USER_NOT_FOUND');
  }

  const matches = await bcrypt.compare(currentPassword, user.password_hash);
  if (!matches) {
    throw new AppError('Password saat ini tidak sesuai.', 400, 'INVALID_PASSWORD');
  }
  if (currentPassword === newPassword) {
    throw new AppError('Password baru harus berbeda dari password saat ini.', 400, 'SAME_PASSWORD');
  }

  const passwordHash = await bcrypt.hash(newPassword, 12);
  await prisma.appUser.update({
    where: { id: user.id },
    data: { password_hash: passwordHash },
  });

  success(res, null, 'Password berhasil diperbarui.');
}));

router.post('/logout', (req, res) => {
  res.clearCookie(requireAuth.cookieName, { ...cookieOptions(), maxAge: undefined });
  success(res, null, 'Logout berhasil');
});

module.exports = router;
