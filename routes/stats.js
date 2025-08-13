const express = require('express');
const router = express.Router();
const fs = require('fs-extra');
const path = require('path'); // Added missing import for path

// Get utilities
const { debugLog, errorLog } = require('../utils/logger');
const { fileTypeDirs } = require('../utils/fileUtils');

// Get file statistics
router.get('/', async (req, res) => {
  try {
    debugLog('Stats request', { 
      ip: req.ip, 
      userAgent: req.get('User-Agent')
    });

    const stats = {};
    
    for (const [typeName, dirPath] of Object.entries(fileTypeDirs)) {
      try {
        const files = await fs.readdir(dirPath);
        let totalSize = 0;
        
        debugLog(`Calculating stats for ${typeName}`, { fileCount: files.length, path: dirPath });
        
        for (const file of files) {
          try {
            const filePath = path.join(dirPath, file);
            const fileStats = await fs.stat(filePath);
            totalSize += fileStats.size;
          } catch (fileError) {
            errorLog(`Error processing file ${file} for stats`, fileError);
            console.error(`Error processing file ${file} for stats:`, fileError);
          }
        }
        
        stats[typeName] = {
          count: files.length,
          totalSize: totalSize
        };
      } catch (dirError) {
        errorLog(`Error reading directory ${typeName} for stats`, dirError);
        console.error(`Error reading directory ${typeName} for stats:`, dirError);
        stats[typeName] = {
          count: 0,
          totalSize: 0
        };
      }
    }
    
    debugLog('Stats calculated successfully', { stats });
    
    res.json({
      success: true,
      company: 'DexPro',
      stats: stats
    });
  } catch (error) {
    errorLog('Stats error', error);
    console.error('Stats error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Failed to get statistics',
      company: 'DexPro'
    });
  }
});

module.exports = router; 