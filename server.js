const express = require('express');
const cors = require('cors');
const fs = require('fs-extra');
const path = require('path');

// Create logs directory first
const logDir = path.join(__dirname, 'logs');
try {
    fs.ensureDirSync(logDir);
    console.log('✅ Logs directory created');
} catch (error) {
    console.error('❌ Error creating logs directory:', error);
}

// Import utilities and middleware
const { debugLog, errorLog, accessLog } = require('./utils/logger');
const { initializeDirectories, uploadsDir } = require('./utils/fileUtils');
const { errorHandler, notFoundHandler } = require('./middleware/errorHandler');

// Import routes
const mediaRoutes = require('./routes');

const app = express();
const PORT = process.env.PORT || 3000;

// Company branding
const COMPANY_NAME = 'DexPro';

// Enhanced error handling and logging
process.on('uncaughtException', (error) => {
    console.error('Uncaught Exception:', error);
    try {
        errorLog('Uncaught Exception', error);
    } catch (logError) {
        console.error('Failed to log error:', logError);
    }
    process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
    console.error('Unhandled Rejection at:', promise, 'reason:', reason);
    try {
        errorLog('Unhandled Rejection', { reason: reason?.toString(), promise: promise?.toString() });
    } catch (logError) {
        console.error('Failed to log error:', logError);
    }
    process.exit(1);
});

// Initialize directories
try {
    initializeDirectories();
    console.log('✅ Directories initialized successfully');
} catch (error) {
    console.error('❌ Error initializing directories:', error);
}

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Access logging middleware
app.use(accessLog);

// Request debugging middleware
app.use((req, res, next) => {
    try {
        debugLog('Incoming request', {
            method: req.method,
            url: req.url,
            headers: req.headers,
            query: req.query,
            body: req.body,
            ip: req.ip || req.connection.remoteAddress
        });
    } catch (logError) {
        console.error('Failed to log request:', logError);
    }
    
    console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
    next();
});

// Root endpoint for basic testing
app.get('/', (req, res) => {
  try {
    debugLog('Root endpoint accessed', { ip: req.ip, userAgent: req.get('User-Agent') });
  } catch (logError) {
    console.error('Failed to log root access:', logError);
  }
  
  res.json({
    success: true,
    message: `${COMPANY_NAME} File Serve API`,
    company: COMPANY_NAME,
    version: '1.0.0',
    endpoints: {
      health: '/media/health',
      upload: '/media/upload',
      files: '/media/files',
      stats: '/media/stats',
      test: '/media/test'
    }
  });
});

// Mount media routes
app.use('/media', mediaRoutes);

// Error handling middleware
app.use(errorHandler);

// 404 handler
app.use(notFoundHandler);

// Start server with error handling
try {
  app.listen(PORT, () => {
    try {
      debugLog('Server started successfully', {
        port: PORT,
        environment: process.env.NODE_ENV || 'development',
        uploadsDir,
        pid: process.pid
      });
    } catch (logError) {
      console.error('Failed to log server start:', logError);
    }
    
    console.log(`🚀 ${COMPANY_NAME} File Serve API running on port ${PORT}`);
    console.log(`📡 API Base URL: http://localhost:${PORT}/media`);
    console.log(`🏢 Powered by ${COMPANY_NAME}`);
    console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`📁 Uploads directory: ${uploadsDir}`);
    console.log(`📝 Logs directory: ${logDir}`);
    console.log(`🔗 Root endpoint: http://localhost:${PORT}/`);
    console.log(`🔗 Health check: http://localhost:${PORT}/media/health`);
    console.log(`🔗 Test endpoint: http://localhost:${PORT}/media/test`);
    console.log(`📊 Log files: debug.log, error.log, access.log`);
  });
} catch (error) {
  console.error('Failed to start server:', error);
  try {
    errorLog('Failed to start server', error);
  } catch (logError) {
    console.error('Failed to log server error:', logError);
  }
  process.exit(1);
} 