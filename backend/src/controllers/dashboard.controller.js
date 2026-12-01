const { success } = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');
const service = require('../services/dashboard.service');
exports.summary = asyncHandler(async (req,res) => success(res, await service.getSummary(req.query), 'Ringkasan dashboard berhasil diambil'));
exports.alerts = asyncHandler(async (req,res) => success(res, await service.getAlerts(req.query), 'Daftar peringatan berhasil diambil'));
