const express = require('express');
const router = express.Router();
const companyService = require('../services/companyService');
const { verifyToken, verifyRole } = require('../middleware/auth');

router.get('/dashboard', verifyToken, verifyRole(['COMPANY_MANAGER']), companyService.getDashboard);
router.get('/agents', verifyToken, verifyRole(['COMPANY_MANAGER']), companyService.getAllAgents);

module.exports = router;
