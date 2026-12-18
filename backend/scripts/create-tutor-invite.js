const { createHash, randomBytes } = require('crypto');
const prisma = require('../src/config/prisma');

async function main() {
  const tutorId = (process.argv[2] || '').trim();
  if (!tutorId || tutorId.length > 20) {
    throw new Error('Gunakan: npm run auth:create-tutor-invite -- <ID_TUTOR>');
  }

  const tutor = await prisma.tutor.findUnique({ where: { tutor_id: tutorId } });
  if (!tutor || tutor.status !== 'Aktif') {
    throw new Error('Data tutor tidak ditemukan atau statusnya tidak aktif.');
  }

  const existingUser = await prisma.appUser.findUnique({
    where: { tutor_id: tutorId },
    select: { id: true },
  });
  if (existingUser) throw new Error('Tutor ini sudah memiliki akun.');

  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const inviteCode = Array.from(randomBytes(8), (byte) => alphabet[byte % alphabet.length]).join('');
  const tokenHash = createHash('sha256').update(inviteCode).digest('hex');
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

  await prisma.tutorInvite.upsert({
    where: { tutor_id: tutorId },
    create: { tutor_id: tutorId, invite_code: inviteCode, token_hash: tokenHash, expires_at: expiresAt },
    update: { invite_code: inviteCode, token_hash: tokenHash, expires_at: expiresAt, used_at: null, created_at: new Date() },
  });

  console.log(`Kode undangan untuk ${tutor.nama} (sekali pakai, berlaku 7 hari):`);
  console.log(inviteCode);
  console.log('Berikan kode ini langsung kepada tutor. Kode lama untuk tutor ini sudah tidak berlaku.');
}

main()
  .catch((error) => {
    console.error(error.message || 'Gagal membuat undangan tutor.');
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
