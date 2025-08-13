const express = require('express');
const router = express.Router();
const { debugLog } = require('../utils/logger');

// Import route modules
const healthRoutes = require('./health');
const uploadRoutes = require('./upload');
const filesRoutes = require('./files');
const statsRoutes = require('./stats');
const testRoutes = require('./test');

// Test route directly on the main router
router.get('/', (req, res) => {
    debugLog('Main media router accessed', { 
        method: req.method, 
        url: req.url, 
        ip: req.ip 
    });
    res.json({
        success: true,
        message: 'DexPro Media Router is working',
        company: 'DexPro',
        timestamp: new Date().toISOString(),
        availableRoutes: {
            health: '/media/health',
            upload: '/media/upload',
            files: '/media/files',
            stats: '/media/stats',
            test: '/media/test'
        }
    });
});

// Mount routes
router.use('/health', healthRoutes);
router.use('/upload', uploadRoutes);
router.use('/files', filesRoutes);
router.use('/stats', statsRoutes);
router.use('/test', testRoutes);

module.exports = router; 