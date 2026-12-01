const router=require('express').Router();const {success}=require('../utils/apiResponse');const prisma=require('../config/prisma');const ah=require('../utils/asyncHandler');const AppError=require('../utils/AppError');
router.get('/health',ah(async(req,res)=>{await prisma.$queryRaw`SELECT 1`;success(res,{server:'ok',database:'connected',ai_mode:process.env.AI_MOCK_MODE==='false'?'live':'mock'},'Layanan berjalan');}));
router.use('/',require('./master.routes'));
router.use('/absensi',require('./absensi.routes'));
router.use('/pembayaran',require('./pembayaran.routes'));
router.use('/riwayat',require('./riwayat.routes'));
router.use('/dashboard',require('./dashboard.routes'));
router.use('/ai',require('./ai.routes'));
module.exports=router;
