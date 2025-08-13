const path = require('path');
const fs = require('fs-extra');

// File type mapping
const fileTypeMap = {
  // Images
  'jpg': 'images', 'jpeg': 'images', 'png': 'images', 'gif': 'images', 
  'bmp': 'images', 'svg': 'images', 'webp': 'images', 'ico': 'images',
  
  // Documents
  'pdf': 'documents', 'doc': 'documents', 'docx': 'documents', 
  'txt': 'documents', 'rtf': 'documents', 'odt': 'documents',
  'xls': 'documents', 'xlsx': 'documents', 'ppt': 'documents', 'pptx': 'documents',
  
  // Videos
  'mp4': 'videos', 'avi': 'videos', 'mov': 'videos', 'wmv': 'videos',
  'flv': 'videos', 'webm': 'videos', 'mkv': 'videos', 'm4v': 'videos',
  
  // Audio
  'mp3': 'audio', 'wav': 'audio', 'flac': 'audio', 'aac': 'audio',
  'ogg': 'audio', 'wma': 'audio', 'm4a': 'audio',
  
  // Archives
  'zip': 'archives', 'rar': 'archives', '7z': 'archives', 'tar': 'archives',
  'gz': 'archives', 'bz2': 'archives'
};

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, '..', 'uploads');

// Create subdirectories for different file types
const fileTypeDirs = {
  images: path.join(uploadsDir, 'images'),
  documents: path.join(uploadsDir, 'documents'),
  videos: path.join(uploadsDir, 'videos'),
  audio: path.join(uploadsDir, 'audio'),
  archives: path.join(uploadsDir, 'archives'),
  others: path.join(uploadsDir, 'others')
};

// Initialize directories
function initializeDirectories() {
    try {
        fs.ensureDirSync(uploadsDir);
        
        Object.values(fileTypeDirs).forEach(dir => {
            fs.ensureDirSync(dir);
        });
        
        return true;
    } catch (error) {
        console.error('Error initializing directories:', error);
        return false;
    }
}

// Helper function to get file type
function getFileType(ext) {
    return fileTypeMap[ext] || 'others';
}

// Helper function to get base URL
function getBaseUrl(req) {
    return `${req.protocol}://${req.get('host')}`;
}

// Initialize directories on module load
initializeDirectories();

module.exports = {
    fileTypeMap,
    fileTypeDirs,
    uploadsDir,
    getFileType,
    getBaseUrl,
    initializeDirectories
}; 