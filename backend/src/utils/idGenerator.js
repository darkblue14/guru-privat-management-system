const prisma = require('../config/prisma');

const models = {
  tutor: ['tutor', 'tutor_id', 'T'],
  siswa: ['siswa', 'siswa_id', 'S'],
  jadwal: ['jadwal', 'jadwal_id', 'J'],
  sesi: ['sesi', 'sesi_id', 'SE'],
  pembayaran: ['pembayaran', 'bayar_id', 'B'],
  tarif: ['tarif', 'tarif_id', 'TR'],
};

exports.createIdGenerator = (kind, client = prisma) => {
  const [model, field, prefix] = models[kind];
  let nextValue;

  return async () => {
    if (nextValue === undefined) {
      const rows = await client[model].findMany({ select: { [field]: true } });
      const max = rows.reduce((currentMax, row) => {
        const value = Number(String(row[field]).replace(/^\D+/, ''));
        return Number.isFinite(value) ? Math.max(currentMax, value) : currentMax;
      }, 0);
      nextValue = max + 1;
    }

    const id = `${prefix}${String(nextValue).padStart(3, '0')}`;
    nextValue += 1;
    return id;
  };
};

exports.nextId = async (kind, client = prisma) => exports.createIdGenerator(kind, client)();
