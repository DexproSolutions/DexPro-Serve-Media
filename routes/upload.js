const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');

// Get utilities
const { debugLog, errorLog } = require('../utils/logger');
const { getFileType, getBaseUrl, fileTypeDirs } = require('../utils/fileUtils');

// Multer configuration
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    try {
        const ext = path.extname(file.originalname).toLowerCase().substring(1);
        const fileType = getFileType(ext);
        debugLog('Multer destination', { originalName: file.originalname, ext, fileType, destination: fileTypeDirs[fileType] });
        cb(null, fileTypeDirs[fileType]);
    } catch (error) {
        errorLog('Error in multer destination', error);
        console.error('Error in multer destination:', error);
        cb(error);
    }
  },
  filename: function (req, file, cb) {
    try {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        const filename = file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname);
        debugLog('Multer filename', { originalName: file.originalname, generatedName: filename });
        cb(null, filename);
    } catch (error) {
        errorLog('Error in multer filename', error);
        console.error('Error in multer filename:', error);
        cb(error);
    }
  }
});

const upload = multer({ 
  storage: storage,
  limits: {
    fileSize: 100 * 1024 * 1024 // 100MB limit
  },
  fileFilter: function (req, file, cb) {
    // Accept all files
    cb(null, true);
  }
});

// Upload file endpoint
router.post('/', upload.single('file'), async (req, res) => {
  try {
    debugLog('File upload attempt', { 
      ip: req.ip, 
      userAgent: req.get('User-Agent'),
      hasFile: !!req.file,
      fileInfo: req.file ? {
        originalName: req.file.originalname,
        size: req.file.size,
        mimetype: req.file.mimetype
      } : null
    });

    if (!req.file) {
      errorLog('Upload failed - No file provided', { ip: req.ip });
      return res.status(400).json({ 
        success: false,
        error: 'No file uploaded',
        company: 'DexPro'
      });
    }

    const fileType = getFileType(path.extname(req.file.originalname).toLowerCase().substring(1));
    const baseUrl = getBaseUrl(req);
    const fileUrl = `${baseUrl}/media/files/${fileType}/${req.file.filename}`;

    const fileInfo = {
      originalName: req.file.originalname,
      filename: req.file.filename,
      size: req.file.size,
      mimetype: req.file.mimetype,
      fileType: fileType,
      uploadDate: new Date().toISOString(),
      url: fileUrl
    };

    debugLog('File uploaded successfully', { fileInfo });

    res.json({
      success: true,
      message: 'File uploaded successfully',
      company: 'DexPro',
      file: fileInfo
    });
  } catch (error) {
    errorLog('Upload error', error);
    console.error('Upload error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Upload failed',
      company: 'DexPro'
    });
  }
});

// GET route for upload endpoint info
router.get('/', (req, res) => {
  debugLog('Upload endpoint info requested', { 
    ip: req.ip, 
    userAgent: req.get('User-Agent') 
  });
  
  res.json({
    success: true,
    message: 'DexPro File Upload Endpoint',
    company: 'DexPro',
    timestamp: new Date().toISOString(),
    endpoint: '/media/upload',
    method: 'POST',
    description: 'Upload files to the server',
    acceptedFileTypes: 'All file types',
    maxFileSize: '100MB',
    example: {
      method: 'POST',
      url: '/media/upload',
      body: 'multipart/form-data with file field',
      response: 'File information with direct URL'
    }
  });
});

module.exports = router; 