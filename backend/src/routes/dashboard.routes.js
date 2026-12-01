const router = require('express').Router();
const controller = require('../controllers/dashboard.controller');
const validate = require('../middlewares/validateRequest');
const schema = require('../validators/dashboard.validator');
router.get('/summary', validate(schema.summary,'query'), controller.summary);
router.get('/alerts', validate(schema.alerts,'query'), controller.alerts);
module.exports = router;
