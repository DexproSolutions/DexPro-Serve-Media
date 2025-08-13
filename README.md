# DexPro File Serve API

A modular Node.js file serve API with upload, retrieval, and sorting capabilities - Powered by DexPro.

## 🏗️ Project Structure

```
├── server.js                 # Main application file
├── routes/                   # Route modules
│   ├── index.js             # Route aggregator
│   ├── health.js            # Health check routes
│   ├── upload.js            # File upload routes
│   ├── files.js             # File management routes
│   ├── stats.js             # Statistics routes
│   └── test.js              # Test/debug routes
├── utils/                    # Utility modules
│   ├── logger.js            # Logging utilities
│   └── fileUtils.js         # File handling utilities
├── middleware/               # Middleware modules
│   └── errorHandler.js      # Error handling middleware
├── uploads/                  # File storage directory
│   ├── images/              # Image files
│   ├── documents/           # Document files
│   ├── videos/              # Video files
│   ├── audio/               # Audio files
│   ├── archives/            # Archive files
│   └── others/              # Other file types
├── logs/                     # Application logs
│   ├── debug.log            # Debug logs
│   ├── error.log            # Error logs
│   └── access.log           # Access logs
├── view-logs.js             # Log viewer utility
├── diagnose-routing.js      # Routing diagnostic tool
├── cpanel-routing-fix.js    # cPanel routing fix utility
├── .htaccess                # Apache configuration
├── package.json             # Project configuration
└── README.md                # This file
```

## 🚀 Quick Start

### Installation

```bash
# Install dependencies
npm install

# Start the server
npm start

# Development mode with auto-restart
npm run dev
```

### Environment Variables

```bash
PORT=3000                    # Server port (default: 3000)
NODE_ENV=production          # Environment (default: development)
```

## 📡 API Endpoints

### Root Information
- **GET** `/` - API information and available endpoints

### Health & Status
- **GET** `/media/health` - Health check
- **GET** `/media/test` - Debug endpoint

### File Management
- **POST** `/media/upload` - Upload a file
- **GET** `/media/files` - List all files
- **GET** `/media/files/:type/:filename` - Download a file
- **DELETE** `/media/files/:type/:filename` - Delete a file

### Statistics
- **GET** `/media/stats` - File statistics

## 📁 File Types

Files are automatically categorized based on their extension:

| Category | Extensions |
|----------|------------|
| **Images** | jpg, jpeg, png, gif, bmp, svg, webp, ico |
| **Documents** | pdf, doc, docx, txt, rtf, odt, xls, xlsx, ppt, pptx |
| **Videos** | mp4, avi, mov, wmv, flv, webm, mkv, m4v |
| **Audio** | mp3, wav, flac, aac, ogg, wma, m4a |
| **Archives** | zip, rar, 7z, tar, gz, bz2 |
| **Others** | All other file types |

## 🔧 Usage Examples

### Upload a File
```bash
curl -X POST -F "file=@document.pdf" http://localhost:3000/media/upload
```

### List Files
```bash
# All files
curl http://localhost:3000/media/files

# Files by type
curl http://localhost:3000/media/files?type=images

# Sorted by size
curl http://localhost:3000/media/files?sort=size
```

### Download a File
```bash
curl http://localhost:3000/media/files/documents/document.pdf
```

### Get Statistics
```bash
curl http://localhost:3000/media/stats
```

## 📊 Logging

The API includes comprehensive logging:

### Log Files
- `logs/debug.log` - Detailed debug information
- `logs/error.log` - Error logs and stack traces
- `logs/access.log` - HTTP request/response logs

### Log Viewer
```bash
# View recent logs
npm run logs recent

# Monitor logs in real-time
npm run logs monitor

# View log statistics
npm run logs stats

# Clear logs
npm run logs clear
```

### Log Commands
```bash
# Check log files
node view-logs.js check

# Show recent logs (all types)
node view-logs.js recent all

# Show recent error logs
node view-logs.js recent error

# Monitor debug logs in real-time
node view-logs.js monitor debug

# Show log statistics
node view-logs.js stats

# Clear all logs
node view-logs.js clear all
```

## 🐛 Debugging

### Routing Diagnostics
```bash
# Run routing diagnostics
npm run diagnose

# Or directly
node diagnose-routing.js
```

### cPanel Deployment
```bash
# Fix cPanel routing issues
node cpanel-routing-fix.js
```

## 🏢 Company Information

- **Company**: DexPro
- **Version**: 1.0.0
- **License**: MIT

## 📝 Response Format

All API responses follow a consistent format:

### Success Response
```json
{
  "success": true,
  "message": "Operation completed successfully",
  "company": "DexPro",
  "data": { ... }
}
```

### Error Response
```json
{
  "success": false,
  "error": "Error description",
  "company": "DexPro"
}
```

## 🔒 Security Features

- CORS enabled for cross-origin requests
- File size limits (100MB per file)
- Secure file type validation
- Comprehensive error handling
- Access logging for audit trails

## 📈 Performance

- Modular architecture for better maintainability
- Efficient file categorization
- Optimized file operations
- Memory usage monitoring
- Response time tracking

## 🤝 Contributing

1. Follow the modular structure
2. Add comprehensive logging
3. Include error handling
4. Update documentation
5. Test thoroughly

## 📄 License

MIT License - see LICENSE file for details.

---

**Powered by DexPro** 🏢 