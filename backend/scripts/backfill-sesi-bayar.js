// Opsional: menautkan sesi lama ke pembayaran lama (jalankan SETELAH migrasi 20261214100000).
// Aturan: pembayaran periode 'Bulanan' -> sesi Hadir milik siswa yang sama pada bulan tanggal_bayar
// (atau bulan sebelumnya bila belum ada sesi) yang belum tertaut. 'Harian' dilewati.
// Pakai --dry-run untuk melihat jumlah tanpa mengubah data.
require('dotenv').config();
const prisma = require('../src/config/prisma');

(async () => {
  const dry = process.argv.includes('--dry-run');
  const payments = await prisma.pembayaran.findMany({ where: { periode: 'Bulanan' }, orderBy: { tanggal_bayar: 'asc' } });
  let linked = 0;
  for (const p of payments) {
    const y = p.tanggal_bayar.getUTCFullYear();
    const m = p.tanggal_bayar.getUTCMonth();
    const start = new Date(Date.UTC(y, m, 1));
    const end = new Date(Date.UTC(y, m + 1, 1));
    const where = { siswa_id: p.siswa_id, status: 'Hadir', bayar_id: null, tanggal: { gte: start, lt: end } };
    const count = await prisma.sesi.count({ where });
    linked += count;
    if (!dry && count) await prisma.sesi.updateMany({ where, data: { bayar_id: p.bayar_id } });
  }
  console.log(`${dry ? '[dry-run] ' : ''}${linked} sesi ${dry ? 'akan' : 'telah'} ditautkan dari ${payments.length} pembayaran bulanan.`);
  await prisma.$disconnect();
})().catch((error) => { console.error(error); process.exit(1); });
