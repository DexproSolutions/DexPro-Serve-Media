const express = require('express');
const router = express.Router();

// Get logging functions from utils
const { debugLog } = require('../utils/logger');

// Health check endpoint
router.get('/', (req, res) => {
  debugLog('Health check endpoint accessed', { ip: req.ip, userAgent: req.get('User-Agent') });
  
  res.json({
    success: true,
    message: 'DexPro File Serve API is running',
    company: 'DexPro',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
    port: process.env.PORT || 3000
  });
});

module.exports = router; 