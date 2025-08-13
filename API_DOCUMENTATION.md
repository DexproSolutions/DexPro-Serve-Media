# DexPro File Serve API Documentation

A clean, lightweight Node.js API for file upload, retrieval, and management - **Powered by DexPro**.

## Base URL
```
http://localhost:3000/api
```

## Authentication
Currently, no authentication is required. All endpoints are publicly accessible.

## Response Format
All API responses follow a consistent format with DexPro branding:

**Success Response:**
```json
{
  "success": true,
  "message": "Operation successful",
  "company": "DexPro",
  "data": { ... }
}
```

**Error Response:**
```json
{
  "success": false,
  "error": "Error message",
  "company": "DexPro"
}
```

## Endpoints

### 1. Upload File
**POST** `/upload`

Upload a single file and get the direct download URL.

**Request:**
- Content-Type: `multipart/form-data`
- Body: `file` field with the file

**Response:**
```json
{
  "success": true,
  "message": "File uploaded successfully",
  "company": "DexPro",
  "file": {
    "originalName": "example.jpg",
    "filename": "file-1234567890-123456789.jpg",
    "size": 1024000,
    "mimetype": "image/jpeg",
    "fileType": "images",
    "uploadDate": "2024-01-01T12:00:00.000Z",
    "url": "http://localhost:3000/api/files/images/file-1234567890-123456789.jpg"
  }
}
```

**cURL Example:**
```bash
curl -X POST \
  -F "file=@/path/to/your/file.jpg" \
  http://localhost:3000/api/upload
```

**JavaScript Example:**
```javascript
const formData = new FormData();
formData.append('file', fileInput.files[0]);

fetch('http://localhost:3000/api/upload', {
  method: 'POST',
  body: formData
})
.then(response => response.json())
.then(data => {
  console.log('File URL:', data.file.url);
  console.log('Powered by:', data.company);
});
```

### 2. Get All Files
**GET** `/files`

Get all files with optional filtering and sorting.

**Query Parameters:**
- `type` (optional): Filter by file type
  - Values: `images`, `documents`, `videos`, `audio`, `archives`, `others`
- `sort` (optional): Sort order
  - Values: `name`, `size`, `date`, `type`
  - Default: `name`

**Response:**
```json
{
  "success": true,
  "company": "DexPro",
  "files": [
    {
      "name": "file-1234567890-123456789.jpg",
      "originalName": "example.jpg",
      "size": 1024000,
      "type": "images",
      "uploadDate": "2024-01-01T12:00:00.000Z",
      "url": "http://localhost:3000/api/files/images/file-1234567890-123456789.jpg"
    }
  ],
  "total": 1
}
```

**cURL Examples:**
```bash
# Get all files
curl http://localhost:3000/api/files

# Get only images
curl http://localhost:3000/api/files?type=images

# Get files sorted by date
curl http://localhost:3000/api/files?sort=date

# Get images sorted by size
curl http://localhost:3000/api/files?type=images&sort=size
```

**JavaScript Example:**
```javascript
fetch('http://localhost:3000/api/files?type=images&sort=date')
.then(response => response.json())
.then(data => {
  console.log('Files:', data.files);
  console.log('Total:', data.total);
  console.log('Powered by:', data.company);
});
```

### 3. Download File
**GET** `/files/:type/:filename`

Download a specific file by type and filename.

**Parameters:**
- `type`: File type category (images, documents, videos, audio, archives, others)
- `filename`: The filename as returned by the upload or files endpoints

**Response:**
- File download (binary content)
- Content-Type: Based on file type

**cURL Example:**
```bash
curl -O http://localhost:3000/api/files/images/file-1234567890-123456789.jpg
```

**JavaScript Example:**
```javascript
// Direct download
window.open('http://localhost:3000/api/files/images/filename.jpg');

// Or fetch and download
fetch('http://localhost:3000/api/files/images/filename.jpg')
.then(response => response.blob())
.then(blob => {
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'filename.jpg';
  a.click();
});
```

### 4. Delete File
**DELETE** `/files/:type/:filename`

Delete a specific file by type and filename.

**Parameters:**
- `type`: File type category
- `filename`: The filename to delete

**Response:**
```json
{
  "success": true,
  "message": "File deleted successfully",
  "company": "DexPro"
}
```

**cURL Example:**
```bash
curl -X DELETE http://localhost:3000/api/files/images/file-1234567890-123456789.jpg
```

**JavaScript Example:**
```javascript
fetch('http://localhost:3000/api/files/images/filename.jpg', {
  method: 'DELETE'
})
.then(response => response.json())
.then(data => {
  console.log('Delete result:', data);
  console.log('Powered by:', data.company);
});
```

### 5. Get Statistics
**GET** `/stats`

Get file statistics by type.

**Response:**
```json
{
  "success": true,
  "company": "DexPro",
  "stats": {
    "images": {
      "count": 5,
      "totalSize": 5120000
    },
    "documents": {
      "count": 3,
      "totalSize": 2048000
    },
    "videos": {
      "count": 2,
      "totalSize": 10485760
    },
    "audio": {
      "count": 1,
      "totalSize": 1024000
    },
    "archives": {
      "count": 0,
      "totalSize": 0
    },
    "others": {
      "count": 0,
      "totalSize": 0
    }
  }
}
```

**cURL Example:**
```bash
curl http://localhost:3000/api/stats
```

**JavaScript Example:**
```javascript
fetch('http://localhost:3000/api/stats')
.then(response => response.json())
.then(data => {
  console.log('Statistics:', data.stats);
  console.log('Powered by:', data.company);
});
```

### 6. Health Check
**GET** `/health`

Check if the API is running.

**Response:**
```json
{
  "success": true,
  "message": "DexPro File Serve API is running",
  "company": "DexPro",
  "timestamp": "2024-01-01T12:00:00.000Z"
}
```

**cURL Example:**
```bash
curl http://localhost:3000/api/health
```

## File Types

Files are automatically categorized based on their extension:

### Images
- JPG, JPEG, PNG, GIF, BMP, SVG, WebP, ICO

### Documents
- PDF, DOC, DOCX, TXT, RTF, ODT, XLS, XLSX, PPT, PPTX

### Videos
- MP4, AVI, MOV, WMV, FLV, WebM, MKV, M4V

### Audio
- MP3, WAV, FLAC, AAC, OGG, WMA, M4A

### Archives
- ZIP, RAR, 7Z, TAR, GZ, BZ2

### Others
- Any file type not in the above categories

## Error Codes

| Status Code | Description |
|-------------|-------------|
| 200 | Success |
| 400 | Bad Request (e.g., no file uploaded) |
| 404 | File or route not found |
| 500 | Server error |

## File Size Limits

- Maximum file size: 100MB
- Configurable in server.js

## CORS

The API supports CORS and can be accessed from any origin.

## Rate Limiting

Currently, no rate limiting is implemented.

## Security Considerations

- File size limits prevent abuse
- File type validation through categorization
- Secure file naming with timestamps
- No authentication (implement as needed)

## Examples

### Complete Upload and Download Flow

```javascript
// 1. Upload a file
const formData = new FormData();
formData.append('file', fileInput.files[0]);

fetch('http://localhost:3000/api/upload', {
  method: 'POST',
  body: formData
})
.then(response => response.json())
.then(data => {
  if (data.success) {
    console.log('File uploaded:', data.file.url);
    console.log('Powered by:', data.company);
    
    // 2. Get all files
    return fetch('http://localhost:3000/api/files');
  }
})
.then(response => response.json())
.then(data => {
  if (data.success) {
    console.log('All files:', data.files);
    console.log('Powered by:', data.company);
    
    // 3. Download the first file
    if (data.files.length > 0) {
      window.open(data.files[0].url);
    }
  }
});
```

### File Management Dashboard

```javascript
// Get statistics
fetch('http://localhost:3000/api/stats')
.then(response => response.json())
.then(data => {
  const stats = data.stats;
  console.log('Total files:', Object.values(stats).reduce((sum, type) => sum + type.count, 0));
  console.log('Total size:', Object.values(stats).reduce((sum, type) => sum + type.totalSize, 0));
  console.log('Powered by:', data.company);
});

// Get files by type
fetch('http://localhost:3000/api/files?type=images&sort=date')
.then(response => response.json())
.then(data => {
  data.files.forEach(file => {
    console.log(`${file.originalName} - ${file.size} bytes - ${file.url}`);
  });
  console.log('Powered by:', data.company);
});
```

## About DexPro

This File Serve API is proudly powered by **DexPro**, delivering professional-grade file management solutions with automatic categorization and seamless integration capabilities. 