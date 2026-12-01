const { success } = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');
const service = require('../services/ai.service');
exports.predictFee = asyncHandler(async (req,res) => success(res, await service.predictFee(req.body), 'Estimasi tarif berhasil diproses'));
exports.summary = asyncHandler(async (req,res) => success(res, await service.summary(req.body), 'Ringkasan bisnis berhasil dibuat'));
exports.history = asyncHandler(async (req,res) => { const result = await service.history(req.query); success(res, result.items, 'Riwayat ringkasan AI berhasil diambil', 200, result.meta); });
