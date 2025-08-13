#!/usr/bin/env node

// DexPro File Serve API - cPanel Routing Fix
// This script fixes the routing issues where requests don't reach the Node.js app

const fs = require('fs-extra');
const path = require('path');

console.log('🔧 DexPro File Serve API - cPanel Routing Fix');
console.log('============================================');

// Configuration
const config = {
    appName: 'dexpro-file-api',
    port: process.env.PORT || 3000,
    domain: 'cloud.dexprosolutions.com'
};

// Fix 1: Create proper .htaccess for cPanel
async function createHtaccess() {
    const htaccessContent = `# DexPro File Serve API - cPanel Routing Configuration
RewriteEngine On

# Enable proxy modules
<IfModule mod_proxy.c>
    <IfModule mod_proxy_http.c>
        # Proxy all requests to Node.js application
        RewriteCond %{REQUEST_FILENAME} !-f
        RewriteCond %{REQUEST_FILENAME} !-d
        RewriteRule ^(.*)$ http://localhost:${config.port}/$1 [P,L]
    </IfModule>
</IfModule>

# Alternative method if proxy doesn't work
<IfModule !mod_proxy.c>
    # Redirect all requests to Node.js
    RewriteCond %{REQUEST_FILENAME} !-f
    RewriteCond %{REQUEST_FILENAME} !-d
    RewriteRule ^(.*)$ http://localhost:${config.port}/$1 [R=302,L]
</IfModule>

# Security headers
Header always set X-Content-Type-Options nosniff
Header always set X-Frame-Options DENY
Header always set X-XSS-Protection "1; mode=block"
Header always set X-Powered-By "DexPro"

# Prevent access to sensitive files
<Files ".env">
    Order allow,deny
    Deny from all
</Files>

<Files "package.json">
    Order allow,deny
    Deny from all
</Files>

<Files "package-lock.json">
    Order allow,deny
    Deny from all
</Files>

<Files "server.js">
    Order allow,deny
    Deny from all
</Files>

# Prevent directory listing
Options -Indexes

# Custom error pages
ErrorDocument 403 "Access Forbidden - DexPro File Serve API"
ErrorDocument 404 "Not Found - DexPro File Serve API"
ErrorDocument 500 "Internal Server Error - DexPro File Serve API"

# Log routing attempts
RewriteLog "/tmp/rewrite.log"
RewriteLogLevel 3
`;

    try {
        await fs.writeFile('.htaccess', htaccessContent);
        console.log('✅ .htaccess created with proper routing configuration');
        return true;
    } catch (error) {
        console.error('❌ Error creating .htaccess:', error.message);
        return false;
    }
}

// Fix 2: Create alternative .htaccess for subdomain
async function createSubdomainHtaccess() {
    const htaccessContent = `# DexPro File Serve API - Subdomain Configuration
RewriteEngine On

# Handle subdomain routing
RewriteCond %{HTTP_HOST} ^${config.domain}$ [NC]
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME} !-d
RewriteRule ^(.*)$ http://localhost:${config.port}/$1 [P,L]

# Security headers
Header always set X-Content-Type-Options nosniff
Header always set X-Frame-Options DENY
Header always set X-XSS-Protection "1; mode=block"

# Prevent access to sensitive files
<Files ".env">
    Order allow,deny
    Deny from all
</Files>

<Files "package.json">
    Order allow,deny
    Deny from all
</Files>

# Prevent directory listing
Options -Indexes
`;

    try {
        await fs.writeFile('.htaccess.subdomain', htaccessContent);
        console.log('✅ Alternative .htaccess for subdomain created');
        return true;
    } catch (error) {
        console.error('❌ Error creating subdomain .htaccess:', error.message);
        return false;
    }
}

// Fix 3: Create Node.js application configuration
async function createNodeAppConfig() {
    const appConfigContent = `{
  "name": "${config.appName}",
  "script": "server.js",
  "instances": 1,
  "exec_mode": "fork",
  "env": {
    "NODE_ENV": "development",
    "PORT": ${config.port}
  },
  "env_production": {
    "NODE_ENV": "production",
    "PORT": ${config.port}
  },
  "error_file": "./logs/err.log",
  "out_file": "./logs/out.log",
  "log_file": "./logs/combined.log",
  "time": true,
  "max_memory_restart": "512M",
  "node_args": "--max-old-space-size=512",
  "watch": false,
  "ignore_watch": ["node_modules", "uploads", "logs"],
  "merge_logs": true,
  "log_date_format": "YYYY-MM-DD HH:mm:ss Z",
  "restart_delay": 4000,
  "max_restarts": 10,
  "autorestart": true,
  "cron_restart": "0 2 * * *"
}`;

    try {
        await fs.writeFile('ecosystem.config.js', `module.exports = ${appConfigContent};`);
        console.log('✅ PM2 ecosystem config created');
        return true;
    } catch (error) {
        console.error('❌ Error creating PM2 config:', error.message);
        return false;
    }
}

// Fix 4: Create startup script
async function createStartupScript() {
    const startupContent = `#!/bin/bash

# DexPro File Serve API - Startup Script
echo "🚀 Starting DexPro File Serve API..."

# Set environment
export NODE_ENV=production
export PORT=${config.port}

# Create necessary directories
mkdir -p uploads/images uploads/documents uploads/videos uploads/audio uploads/archives uploads/others
mkdir -p logs

# Set permissions
chmod -R 755 uploads/
chmod -R 755 logs/
chmod 644 server.js
chmod 644 package.json

# Install dependencies if needed
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install --production
fi

# Stop existing processes
if command -v pm2 &> /dev/null; then
    echo "🛑 Stopping existing processes..."
    pm2 stop ${config.appName} 2>/dev/null || true
    pm2 delete ${config.appName} 2>/dev/null || true
fi

# Start the application
echo "▶️ Starting application..."
if command -v pm2 &> /dev/null; then
    pm2 start ecosystem.config.js --env production
    pm2 save
    echo "✅ Application started with PM2"
else
    echo "⚠️ PM2 not found, starting with node..."
    nohup node server.js > logs/app.log 2>&1 &
    echo "✅ Application started with node"
fi

echo "🎉 DexPro File Serve API is ready!"
echo "📡 API Base URL: http://${config.domain}/media"
echo "🏢 Powered by DexPro"
`;

    try {
        await fs.writeFile('start.sh', startupContent);
        await fs.chmod('start.sh', 0o755);
        console.log('✅ Startup script created');
        return true;
    } catch (error) {
        console.error('❌ Error creating startup script:', error.message);
        return false;
    }
}

// Fix 5: Create cPanel specific configuration
async function createCpanelConfig() {
    const cpanelConfigContent = `// DexPro File Serve API - cPanel Configuration
const path = require('path');
const fs = require('fs-extra');

// cPanel specific settings
const cpanelConfig = {
    port: process.env.PORT || ${config.port},
    domain: '${config.domain}',
    uploadsPath: path.join(__dirname, 'uploads'),
    logsPath: path.join(__dirname, 'logs'),
    
    // File permissions for cPanel
    permissions: {
        directories: 0o755,
        files: 0o644
    },
    
    // Maximum file size (100MB)
    maxFileSize: 100 * 1024 * 1024,
    
    // Allowed file types
    allowedTypes: {
        images: ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'svg', 'webp', 'ico'],
        documents: ['pdf', 'doc', 'docx', 'txt', 'rtf', 'odt', 'xls', 'xlsx', 'ppt', 'pptx'],
        videos: ['mp4', 'avi', 'mov', 'wmv', 'flv', 'webm', 'mkv', 'm4v'],
        audio: ['mp3', 'wav', 'flac', 'aac', 'ogg', 'wma', 'm4a'],
        archives: ['zip', 'rar', '7z', 'tar', 'gz', 'bz2']
    }
};

// Initialize cPanel directories
function initializeDirectories() {
    try {
        // Create main directories
        fs.ensureDirSync(cpanelConfig.uploadsPath);
        fs.ensureDirSync(cpanelConfig.logsPath);
        
        // Create subdirectories
        Object.keys(cpanelConfig.allowedTypes).forEach(type => {
            const typePath = path.join(cpanelConfig.uploadsPath, type);
            fs.ensureDirSync(typePath);
            fs.chmodSync(typePath, cpanelConfig.permissions.directories);
        });
        
        // Create others directory
        const othersPath = path.join(cpanelConfig.uploadsPath, 'others');
        fs.ensureDirSync(othersPath);
        fs.chmodSync(othersPath, cpanelConfig.permissions.directories);
        
        console.log('✅ cPanel directories initialized');
        return true;
    } catch (error) {
        console.error('❌ Error initializing directories:', error);
        return false;
    }
}

// Check cPanel environment
function checkEnvironment() {
    console.log('🔍 cPanel Environment Check:');
    console.log('  Domain:', cpanelConfig.domain);
    console.log('  Port:', cpanelConfig.port);
    console.log('  Node.js Version:', process.version);
    console.log('  Platform:', process.platform);
    console.log('  Environment:', process.env.NODE_ENV || 'development');
    console.log('  Current Directory:', process.cwd());
}

// Export configuration
module.exports = {
    cpanelConfig,
    initializeDirectories,
    checkEnvironment
};

// Run if executed directly
if (require.main === module) {
    console.log('🚀 DexPro File Serve API - cPanel Configuration');
    console.log('==============================================');
    
    checkEnvironment();
    console.log('');
    
    const initialized = initializeDirectories();
    console.log('');
    
    if (initialized) {
        console.log('✅ cPanel configuration is ready!');
        console.log('📡 API will run on port:', cpanelConfig.port);
        console.log('🌐 Domain:', cpanelConfig.domain);
        console.log('🏢 Powered by DexPro');
    } else {
        console.log('❌ cPanel configuration has issues');
    }
}`;

    try {
        await fs.writeFile('cpanel-config.js', cpanelConfigContent);
        console.log('✅ cPanel configuration file created');
        return true;
    } catch (error) {
        console.error('❌ Error creating cPanel config:', error.message);
        return false;
    }
}

// Fix 6: Create deployment guide
async function createDeploymentGuide() {
    const guideContent = `# DexPro File Serve API - cPanel Deployment Guide

## Current Issue
Your cPanel is not properly routing requests to the Node.js application. All requests (correct and incorrect) show the same error page.

## Solution Steps

### Step 1: Upload All Files
Upload these files to your cPanel directory:
- server.js
- package.json
- .htaccess (created by this script)
- ecosystem.config.js (created by this script)
- start.sh (created by this script)
- cpanel-config.js (created by this script)

### Step 2: Set Permissions
\`\`\`bash
chmod +x start.sh
chmod 644 .htaccess
chmod 644 server.js
chmod 644 package.json
\`\`\`

### Step 3: Create Directories
\`\`\`bash
mkdir -p uploads/images uploads/documents uploads/videos uploads/audio uploads/archives uploads/others
mkdir -p logs
chmod -R 755 uploads/
chmod -R 755 logs/
\`\`\`

### Step 4: Install Dependencies
\`\`\`bash
npm install --production
\`\`\`

### Step 5: Run Configuration
\`\`\`bash
node cpanel-config.js
\`\`\`

### Step 6: Start Application
\`\`\`bash
./start.sh
\`\`\`

### Step 7: Test Endpoints
\`\`\`bash
# Test root
curl http://${config.domain}/

# Test health
curl http://${config.domain}/media/health

# Test stats
curl http://${config.domain}/media/stats
\`\`\`

## Alternative Methods

### Method 1: cPanel Node.js Selector
1. Go to cPanel > Node.js Selector
2. Create new application
3. Set Node.js version to 18.x or higher
4. Set application root to your directory
5. Set application URL to your domain
6. Set application startup file to server.js
7. Set Node.js environment to production
8. Start the application

### Method 2: SSH/Terminal
1. Connect via SSH
2. Navigate to your directory
3. Run: \`./start.sh\`
4. Or run: \`pm2 start ecosystem.config.js --env production\`

### Method 3: Manual Start
\`\`\`bash
export NODE_ENV=production
export PORT=${config.port}
nohup node server.js > logs/app.log 2>&1 &
\`\`\`

## Troubleshooting

### Check if Application is Running
\`\`\`bash
ps aux | grep node
pm2 status
netstat -tlnp | grep :${config.port}
\`\`\`

### Check Logs
\`\`\`bash
tail -f logs/app.log
pm2 logs ${config.appName}
\`\`\`

### Check .htaccess
\`\`\`bash
cat .htaccess
\`\`\`

### Test Local Connection
\`\`\`bash
curl http://localhost:${config.port}/media/health
\`\`\`

## Expected Results

After successful deployment:
- Root endpoint: http://${config.domain}/ ✅
- Health check: http://${config.domain}/media/health ✅
- File upload: http://${config.domain}/media/upload ✅
- File listing: http://${config.domain}/media/files ✅
- Statistics: http://${config.domain}/media/stats ✅

## Support
If issues persist, check:
1. cPanel error logs
2. Node.js application logs
3. .htaccess configuration
4. Port availability
5. File permissions

🏢 Powered by DexPro`;

    try {
        await fs.writeFile('CPANEL_DEPLOYMENT_GUIDE.md', guideContent);
        console.log('✅ Deployment guide created');
        return true;
    } catch (error) {
        console.error('❌ Error creating deployment guide:', error.message);
        return false;
    }
}

// Main fix function
async function runFixes() {
    console.log('🔧 Running cPanel routing fixes...\n');
    
    const results = await Promise.all([
        createHtaccess(),
        createSubdomainHtaccess(),
        createNodeAppConfig(),
        createStartupScript(),
        createCpanelConfig(),
        createDeploymentGuide()
    ]);
    
    const successCount = results.filter(Boolean).length;
    
    console.log('\n📊 Fix Results:');
    console.log('==============');
    console.log(`✅ Successful: ${successCount}/6`);
    console.log(`❌ Failed: ${6 - successCount}/6`);
    
    if (successCount === 6) {
        console.log('\n🎉 All fixes completed successfully!');
        console.log('\n📋 Next Steps:');
        console.log('1. Upload all files to your cPanel directory');
        console.log('2. Run: chmod +x start.sh');
        console.log('3. Run: ./start.sh');
        console.log('4. Test: curl http://' + config.domain + '/media/health');
        console.log('\n📖 See CPANEL_DEPLOYMENT_GUIDE.md for detailed instructions');
        console.log('\n🏢 Powered by DexPro');
    } else {
        console.log('\n❌ Some fixes failed. Please check the errors above.');
    }
}

// Run the fixes
runFixes().catch(console.error); 