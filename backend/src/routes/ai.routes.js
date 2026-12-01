const router = require('express').Router();
const controller = require('../controllers/ai.controller');
const validate = require('../middlewares/validateRequest');
const schema = require('../validators/ai.validator');
router.post('/predict-fee', validate(schema.predictFee,'body'), controller.predictFee);
router.post('/summary', validate(schema.summary,'body'), controller.summary);
router.get('/summary/history', validate(schema.history,'query'), controller.history);
module.exports = router;
