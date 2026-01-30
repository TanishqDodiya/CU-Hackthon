const express = require('express');
const router = express.Router();
const warehouseService = require('../services/warehouseService');
const { verifyToken, verifyRole } = require('../middleware/auth');

router.get('/dashboard', verifyToken, verifyRole(['WAREHOUSE_MANAGER', 'COMPANY_MANAGER']), warehouseService.getDashboard);
router.post('/deposit', verifyToken, verifyRole(['WAREHOUSE_MANAGER']), warehouseService.depositCash);

module.exports = router;
