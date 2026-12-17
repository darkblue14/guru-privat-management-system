// Seeder khusus akun DEMO (Admin Demo + Tutor Demo) memakai data bisnis yang sudah ada.
// Tidak mengubah atau menghapus data bisnis maupun akun pribadi developer.
// Pemakaian:
//   npm run seed:demo                     (buat / perbarui akun demo)
//   node scripts/seed-demo-accounts.js --clean   (hapus akun demo saja)
require('dotenv').config();
const bcrypt = require('bcryptjs');
const prisma = require('../src/config/prisma');

const DEMO_ADMIN = {
  name: process.env.DEMO_ADMIN_NAME || 'Admin Demo',
  email: (process.env.DEMO_ADMIN_EMAIL || 'admin.demo@guruprivat.id').trim().toLowerCase(),
  password: process.env.DEMO_ADMIN_PASSWORD || 'DemoAdmin2026!',
};

const DEMO_TUTOR = {
  email: (process.env.DEMO_TUTOR_EMAIL || 'tutor.demo@guruprivat.id').trim().toLowerCase(),
  password: process.env.DEMO_TUTOR_PASSWORD || 'DemoTutor2026!',
  preferredTutorId: (process.env.DEMO_TUTOR_ID || '').trim() || null,
};

const cleanOnly = process.argv.includes('--clean');

async function pickTutorForDemo(existingTutorUser) {
  if (DEMO_TUTOR.preferredTutorId) {
    const preferred = await prisma.tutor.findUnique({
      where: { tutor_id: DEMO_TUTOR.preferredTutorId },
      include: { app_user: { select: { id: true, email: true } }, _count: { select: { siswa: true, jadwal: true, sesi: true } } },
    });
    if (!preferred || preferred.status !== 'Aktif') {
      throw new Error(`Tutor ${DEMO_TUTOR.preferredTutorId} tidak ditemukan atau tidak aktif.`);
    }
    if (preferred.app_user && preferred.app_user.id !== existingTutorUser?.id) {
      throw new Error(`Tutor ${preferred.tutor_id} sudah terhubung ke akun lain (${preferred.app_user.email}).`);
    }
    return preferred;
  }

  if (existingTutorUser?.tutor_id) {
    const current = await prisma.tutor.findUnique({
      where: { tutor_id: existingTutorUser.tutor_id },
      include: { _count: { select: { siswa: true, jadwal: true, sesi: true } } },
    });
    if (current && current.status === 'Aktif') return current;
  }

  // Pilih tutor aktif yang belum punya akun dan sudah punya data siswa/jadwal
  const candidates = await prisma.tutor.findMany({
    where: { status: 'Aktif', app_user: null },
    include: { _count: { select: { siswa: true, jadwal: true, sesi: true } } },
    orderBy: { tutor_id: 'asc' },
  });
  if (!candidates.length) {
    throw new Error('Tidak ada tutor aktif tanpa akun untuk ditautkan ke akun demo tutor.');
  }
  const withData = candidates.find((t) => t._count.siswa > 0 && t._count.jadwal > 0);
  return withData || candidates[0];
}

async function main() {
  if (cleanOnly) {
    const deleted = await prisma.appUser.deleteMany({
      where: { email: { in: [DEMO_ADMIN.email, DEMO_TUTOR.email] } },
    });
    console.log(JSON.stringify({ action: 'clean', deleted_accounts: deleted.count }, null, 2));
    return;
  }

  const [adminHash, tutorHash, existingTutorUser] = await Promise.all([
    bcrypt.hash(DEMO_ADMIN.password, 12),
    bcrypt.hash(DEMO_TUTOR.password, 12),
    prisma.appUser.findUnique({ where: { email: DEMO_TUTOR.email } }),
  ]);

  const adminUser = await prisma.appUser.upsert({
    where: { email: DEMO_ADMIN.email },
    create: {
      name: DEMO_ADMIN.name,
      email: DEMO_ADMIN.email,
      password_hash: adminHash,
      role: 'ADMIN',
      is_active: true,
    },
    update: {
      name: DEMO_ADMIN.name,
      password_hash: adminHash,
      role: 'ADMIN',
      is_active: true,
    },
    select: { id: true, name: true, email: true, role: true },
  });

  const targetTutor = await pickTutorForDemo(existingTutorUser);
  const tutorUser = await prisma.appUser.upsert({
    where: { email: DEMO_TUTOR.email },
    create: {
      name: `${targetTutor.nama} (Demo)`,
      email: DEMO_TUTOR.email,
      password_hash: tutorHash,
      role: 'TUTOR',
      tutor_id: targetTutor.tutor_id,
      is_active: true,
    },
    update: {
      name: `${targetTutor.nama} (Demo)`,
      password_hash: tutorHash,
      role: 'TUTOR',
      tutor_id: targetTutor.tutor_id,
      is_active: true,
    },
    select: { id: true, name: true, email: true, role: true, tutor_id: true },
  });

  console.log(JSON.stringify({
    action: 'seed_demo_accounts',
    admin: { ...adminUser, password: DEMO_ADMIN.password },
    tutor: {
      ...tutorUser,
      password: DEMO_TUTOR.password,
      linked_data: targetTutor._count,
    },
  }, null, 2));
}

main()
  .catch((error) => {
    console.error(error.message || error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
