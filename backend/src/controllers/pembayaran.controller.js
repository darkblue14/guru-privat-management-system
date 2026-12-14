const s = require('../services/pembayaran.service');
const { success } = require('../utils/apiResponse');

exports.calculate = async (req, res) => success(res, await s.calculate(req.query), 'Nominal berhasil dihitung');
exports.unpaid = async (req, res) => success(res, await s.unpaidSessions(req.query), 'Sesi belum dibayar berhasil diambil');
exports.create = async (req, res) => success(res, await s.create(req.body), 'Pembayaran berhasil disimpan', 201);
