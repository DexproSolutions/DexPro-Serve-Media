const express = require('express');
const router = express.Router();
const fs = require('fs-extra');
const path = require('path'); // Added missing import for path

// Get utilities
const { debugLog, errorLog } = require('../utils/logger');
const { getBaseUrl, fileTypeDirs } = require('../utils/fileUtils');

// Get all files
router.get('/', async (req, res) => {
  try {
    const { type, sort = 'name' } = req.query;
    debugLog('Get files request', { 
      ip: req.ip, 
      userAgent: req.get('User-Agent'),
      type, 
      sort 
    });

    let allFiles = [];
    const baseUrl = getBaseUrl(req);

    // Get files from all directories
    for (const [typeName, dirPath] of Object.entries(fileTypeDirs)) {
      if (type && type !== typeName) continue;
      
      try {
        const files = await fs.readdir(dirPath);
        debugLog(`Reading directory ${typeName}`, { fileCount: files.length, path: dirPath });
        
        for (const file of files) {
          try {
            const filePath = path.join(dirPath, file);
            const stats = await fs.stat(filePath);
            allFiles.push({
              name: file,
              originalName: file.replace(/^[^-]+-\d+-\d+/, '').replace(/^\w+-\d+-\d+/, ''),
              size: stats.size,
              type: typeName,
              uploadDate: stats.birthtime.toISOString(),
              url: `${baseUrl}/media/files/${typeName}/${file}`
            });
          } catch (fileError) {
            errorLog(`Error processing file ${file}`, fileError);
            console.error(`Error processing file ${file}:`, fileError);
          }
        }
      } catch (dirError) {
        errorLog(`Error reading directory ${typeName}`, dirError);
        console.error(`Error reading directory ${typeName}:`, dirError);
      }
    }

    // Sort files
    switch (sort) {
      case 'size':
        allFiles.sort((a, b) => b.size - a.size);
        break;
      case 'date':
        allFiles.sort((a, b) => new Date(b.uploadDate) - new Date(a.uploadDate));
        break;
      case 'type':
        allFiles.sort((a, b) => a.type.localeCompare(b.type));
        break;
      default:
        allFiles.sort((a, b) => a.name.localeCompare(b.name));
    }

    debugLog('Files retrieved successfully', { totalFiles: allFiles.length, type, sort });

    res.json({
      success: true,
      company: 'DexPro',
      files: allFiles,
      total: allFiles.length
    });
  } catch (error) {
    errorLog('Error getting files', error);
    console.error('Error getting files:', error);
    res.status(500).json({ 
      success: false,
      error: 'Failed to get files',
      company: 'DexPro'
    });
  }
});

// Serve files
router.get('/:type/:filename', (req, res) => {
  try {
    const { type, filename } = req.params;
    const filePath = path.join(fileTypeDirs[type], filename);
    
    debugLog('File download request', { 
      ip: req.ip, 
      userAgent: req.get('User-Agent'),
      type, 
      filename, 
      filePath,
      exists: fs.existsSync(filePath)
    });
    
    if (fs.existsSync(filePath)) {
      debugLog('File download started', { type, filename, filePath });
      res.download(filePath);
    } else {
      errorLog('File not found for download', { type, filename, filePath, ip: req.ip });
      res.status(404).json({ 
        success: false,
        error: 'File not found',
        company: 'DexPro'
      });
    }
  } catch (error) {
    errorLog('Error serving file', error);
    console.error('Error serving file:', error);
    res.status(500).json({ 
      success: false,
      error: 'Error serving file',
      company: 'DexPro'
    });
  }
});

// Delete file
router.delete('/:type/:filename', async (req, res) => {
  try {
    const { type, filename } = req.params;
    const filePath = path.join(fileTypeDirs[type], filename);
    
    debugLog('File delete request', { 
      ip: req.ip, 
      userAgent: req.get('User-Agent'),
      type, 
      filename, 
      filePath 
    });
    
    if (await fs.pathExists(filePath)) {
      await fs.remove(filePath);
      debugLog('File deleted successfully', { type, filename, filePath });
      res.json({ 
        success: true,
        message: 'File deleted successfully',
        company: 'DexPro'
      });
    } else {
      errorLog('File not found for deletion', { type, filename, filePath, ip: req.ip });
      res.status(404).json({ 
        success: false,
        error: 'File not found',
        company: 'DexPro'
      });
    }
  } catch (error) {
    errorLog('Delete error', error);
    console.error('Delete error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Failed to delete file',
      company: 'DexPro'
    });
  }
});

module.exports = router; 