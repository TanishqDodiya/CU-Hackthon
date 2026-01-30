const express = require('express');
const router = express.Router();
const agentService = require('../services/agentService');
const { verifyToken, verifyRole } = require('../middleware/auth');

router.get('/dashboard', verifyToken, verifyRole(['AGENT']), agentService.getDashboard);

module.exports = router;
