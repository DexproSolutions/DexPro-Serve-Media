const fs = require('fs-extra');
const path = require('path');

// Enhanced logging system
const logDir = path.join(__dirname, '..', 'logs');
const debugLogPath = path.join(logDir, 'debug.log');
const errorLogPath = path.join(logDir, 'error.log');
const accessLogPath = path.join(logDir, 'access.log');

// Ensure logs directory exists
try {
    fs.ensureDirSync(logDir);
} catch (error) {
    console.error('Failed to create logs directory:', error);
}

// Logging functions
function writeLog(logPath, level, message, data = null) {
    const timestamp = new Date().toISOString();
    const logEntry = {
        timestamp,
        level,
        message,
        data,
        pid: process.pid,
        memory: process.memoryUsage()
    };
    
    const logLine = `[${timestamp}] [${level}] [PID:${process.pid}] ${message}${data ? ' | ' + JSON.stringify(data) : ''}\n`;
    
    try {
        fs.appendFileSync(logPath, logLine);
    } catch (error) {
        console.error('Failed to write to log file:', error);
    }
}

function debugLog(message, data = null) {
    writeLog(debugLogPath, 'DEBUG', message, data);
    if (process.env.NODE_ENV !== 'production') {
        console.log(`🔍 DEBUG: ${message}`, data || '');
    }
}

function errorLog(message, error = null) {
    const errorData = error ? {
        message: error.message,
        stack: error.stack,
        name: error.name
    } : null;
    
    writeLog(errorLogPath, 'ERROR', message, errorData);
    console.error(`❌ ERROR: ${message}`, error || '');
}

function accessLog(req, res, next) {
    const start = Date.now();
    
    res.on('finish', () => {
        const duration = Date.now() - start;
        const logData = {
            method: req.method,
            url: req.url,
            status: res.statusCode,
            duration: `${duration}ms`,
            userAgent: req.get('User-Agent'),
            ip: req.ip || req.connection.remoteAddress,
            contentLength: res.get('Content-Length') || 0
        };
        
        writeLog(accessLogPath, 'ACCESS', `${req.method} ${req.url} ${res.statusCode}`, logData);
    });
    
    next();
}

module.exports = {
    debugLog,
    errorLog,
    accessLog,
    writeLog
}; 