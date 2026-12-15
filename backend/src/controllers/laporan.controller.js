const service = require('../services/laporan.service');
const { success } = require('../utils/apiResponse');

exports.getReport = async (req, res) => {
  const data = await service.getReport(req.query);
  return success(res, data, 'Laporan berhasil diambil');
};

exports.exportCsv = async (req, res) => {
  const csv = await service.exportCsv(req.query);
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="laporan-sesi.csv"');
  return res.send(csv);
};
