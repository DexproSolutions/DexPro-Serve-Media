const express = require('express');
const router = express.Router();

// Get logging functions from utils
const { debugLog } = require('../utils/logger');

// Test endpoint to verify routing
router.get('/', (req, res) => {
  debugLog('Test endpoint accessed', { 
    ip: req.ip, 
    userAgent: req.get('User-Agent'),
    method: req.method,
    url: req.url,
    headers: req.headers
  });
  
  res.json({
    success: true,
    message: 'API routing is working correctly',
    company: 'DexPro',
    timestamp: new Date().toISOString(),
    method: req.method,
    url: req.url,
    headers: req.headers
  });
});

module.exports = router; 