const prisma = require('../config/prisma');
const models = { tutor: ['tutor','tutor_id','T'], siswa: ['siswa','siswa_id','S'], jadwal: ['jadwal','jadwal_id','J'], sesi: ['sesi','sesi_id','SE'], pembayaran: ['pembayaran','bayar_id','B'], tarif: ['tarif','tarif_id','TR'] };
exports.nextId = async (kind) => {
 const [model, field, prefix] = models[kind]; const rows = await prisma[model].findMany({ select: { [field]: true } });
 const max = rows.reduce((m, row) => { const n = Number(String(row[field]).replace(/^\D+/, '')); return Number.isFinite(n) ? Math.max(m,n) : m; }, 0);
 return `${prefix}${String(max+1).padStart(3,'0')}`;
};
