const r = require('express').Router();
const v = require('../validators/pembayaran.validator');
const validate = require('../middlewares/validateRequest');
const c = require('../controllers/pembayaran.controller');
const ah = require('../utils/asyncHandler');

r.get('/calculate', validate(v.calculate, 'query'), ah(c.calculate));
r.get('/sesi-belum-bayar', validate(v.unpaid, 'query'), ah(c.unpaid));
r.post('/', validate(v.create), ah(c.create));

module.exports = r;
