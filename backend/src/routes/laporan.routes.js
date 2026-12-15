const router = require('express').Router();
const validator = require('../validators/laporan.validator');
const validate = require('../middlewares/validateRequest');
const controller = require('../controllers/laporan.controller');
const asyncHandler = require('../utils/asyncHandler');

router.get('/', validate(validator.query, 'query'), asyncHandler(controller.getReport));
router.get('/export', validate(validator.query, 'query'), asyncHandler(controller.exportCsv));

module.exports = router;
