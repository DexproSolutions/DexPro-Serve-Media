const { errorLog } = require('../utils/logger');

// Error handling middleware
function errorHandler(err, req, res, next) {
    errorLog('Express error middleware', err);
    console.error('Express error:', err.stack);
    res.status(500).json({ 
        success: false,
        error: 'Something went wrong!',
        company: 'DexPro'
    });
}

// 404 handler
function notFoundHandler(req, res) {
    errorLog('404 - Route not found', { 
        method: req.method, 
        url: req.url, 
        ip: req.ip, 
        userAgent: req.get('User-Agent'),
        headers: req.headers
    });
    console.log(`404 - Route not found: ${req.method} ${req.url}`);
    res.status(404).json({ 
        success: false,
        error: 'Route not found',
        company: 'DexPro',
        requestedUrl: req.url,
        method: req.method
    });
}

module.exports = {
    errorHandler,
    notFoundHandler
}; 