const router = require('express').Router();
const asyncHandler = require('../utils/asyncHandler');
const validate = require('../middlewares/validateRequest');
const { success } = require('../utils/apiResponse');
const validator = require('../validators/tutor.validator');
const service = require('../services/tutor.service');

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

module.exports = router;
