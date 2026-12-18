const router=require('express').Router();const validate=require('../middlewares/validateRequest');const v=require('../validators/master.validator');const c=require('../controllers/master.controller');const asyncHandler=require('../utils/asyncHandler');
const { randomBytes, createHash } = require('crypto');
const prisma = require('../config/prisma');
const { success } = require('../utils/apiResponse');
const AppError = require('../utils/AppError');

function invitationCode() {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  return Array.from(randomBytes(8), (byte) => alphabet[byte % alphabet.length]).join('');
}

router.get('/tutor-invites', asyncHandler(async (req, res) => {
  const invites = await prisma.tutorInvite.findMany({
    include: { tutor: { select: { nama: true, status: true } } },
    orderBy: { created_at: 'desc' },
  });
  success(res, invites.map((invite) => ({
    tutor_id: invite.tutor_id,
    tutor_name: invite.tutor.nama,
    code: invite.invite_code,
    expires_at: invite.expires_at,
    used_at: invite.used_at,
    created_at: invite.created_at,
  })), 'Undangan tutor berhasil diambil');
}));

router.post('/tutor-invites/:tutorId', asyncHandler(async (req, res) => {
  const tutorId = req.params.tutorId;
  const tutor = await prisma.tutor.findUnique({ where: { tutor_id: tutorId } });
  if (!tutor || tutor.status !== 'Aktif') throw new AppError('Tutor tidak ditemukan atau tidak aktif.', 404, 'TUTOR_NOT_FOUND');
  const existingUser = await prisma.appUser.findUnique({ where: { tutor_id: tutorId }, select: { id: true } });
  if (existingUser) throw new AppError('Tutor ini sudah memiliki akun.', 409, 'ACCOUNT_EXISTS');

  let code;
  for (let attempt = 0; attempt < 10; attempt += 1) {
    code = invitationCode();
    if (!await prisma.tutorInvite.findFirst({ where: { invite_code: code }, select: { tutor_id: true } })) break;
  }
  const tokenHash = createHash('sha256').update(code).digest('hex');
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  const invite = await prisma.tutorInvite.upsert({
    where: { tutor_id: tutorId },
    create: { tutor_id: tutorId, invite_code: code, token_hash: tokenHash, expires_at: expiresAt },
    update: { invite_code: code, token_hash: tokenHash, expires_at: expiresAt, used_at: null, created_at: new Date() },
  });
  success(res, { tutor_id: tutorId, code: invite.invite_code, expires_at: invite.expires_at }, 'Kode undangan tutor berhasil dibuat', 201);
}));

for(const kind of ['tutor','siswa','tarif','jadwal']){const plural={tutor:'tutors',siswa:'siswa',tarif:'tarif',jadwal:'jadwal'}[kind];router.get(`/${plural}`,validate(v.listQuery,'query'),asyncHandler(c.list(kind)));router.post(`/${plural}`,validate(v.create[kind]),asyncHandler(c.create(kind)));router.put(`/${plural}/:id`,validate(v.idParam,'params'),validate(v.update[kind]),asyncHandler(c.update(kind)));router.patch(`/${plural}/:id/deactivate`,validate(v.idParam,'params'),asyncHandler(c.deactivate(kind)));router.delete(`/${plural}/:id`,validate(v.idParam,'params'),asyncHandler(kind==='tarif'?c.remove(kind):c.deactivate(kind)));}
module.exports=router;
