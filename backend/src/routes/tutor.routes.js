const router = require('express').Router();
const asyncHandler = require('../utils/asyncHandler');
const validate = require('../middlewares/validateRequest');
const { success } = require('../utils/apiResponse');
const validator = require('../validators/tutor.validator');
const service = require('../services/tutor.service');
const paymentValidator = require('../validators/pembayaran.validator');
const paymentService = require('../services/pembayaran.service');
const aiValidator = require('../validators/ai.validator');
const aiService = require('../services/ai.service');

router.get('/schedules', asyncHandler(async (req, res) => {
  success(res, await service.schedules(req.user.tutor_id), 'Jadwal tutor berhasil diambil');
}));

router.get('/attendance', validate(validator.attendanceQuery, 'query'), asyncHandler(async (req, res) => {
  const tanggal = req.query.tanggal || new Date().toISOString().slice(0, 10);
  success(res, await service.attendanceForDate(req.user.tutor_id, tanggal), 'Jadwal absensi berhasil diambil');
}));

router.post('/attendance', validate(validator.saveAttendance), asyncHandler(async (req, res) => {
  success(res, await service.saveAttendance(req.user.tutor_id, req.body), 'Absensi berhasil disimpan', 201);
}));

router.post('/attendance/extra', validate(validator.extraAttendance), asyncHandler(async (req, res) => {
  success(res, await service.saveExtraAttendance(req.user.tutor_id, req.body), 'Sesi tambahan berhasil disimpan', 201);
}));

// Estimasi tarif ML AE untuk membantu tutor saat menentukan tarif sesi / calon siswa baru
router.post('/predict-fee', validate(aiValidator.predictFee, 'body'), asyncHandler(async (req, res) => {
  success(res, await aiService.predictFee(req.body), 'Estimasi tarif berhasil dihitung');
}));

// Pembayaran oleh tutor: hanya untuk siswa binaannya sendiri
router.get('/students', asyncHandler(async (req, res) => {
  success(res, await paymentService.studentsOfTutor(req.user.tutor_id), 'Daftar siswa berhasil diambil');
}));

router.get('/payments/unpaid-sessions', validate(paymentValidator.unpaid, 'query'), asyncHandler(async (req, res) => {
  success(res, await paymentService.unpaidSessions(req.query, { tutor_id: req.user.tutor_id }), 'Sesi belum dibayar berhasil diambil');
}));

router.post('/payments', validate(paymentValidator.create), asyncHandler(async (req, res) => {
  success(res, await paymentService.create(req.body, { tutor_id: req.user.tutor_id }), 'Pembayaran berhasil disimpan', 201);
}));

module.exports = router;
