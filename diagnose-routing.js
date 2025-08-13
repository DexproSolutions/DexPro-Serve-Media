#!/usr/bin/env node

// DexPro File Serve API - Routing Diagnostic Script
// This script helps identify why cPanel is not routing requests to Node.js

const fs = require('fs-extra');
const path = require('path');
const { exec } = require('child_process');
const { promisify } = require('util');

const execAsync = promisify(exec);

console.log('🔍 DexPro File Serve API - Routing Diagnostic');
console.log('============================================');

// Configuration
const config = {
    domain: 'cloud.dexprosolutions.com',
    port: process.env.PORT || 3000,
    appName: 'dexpro-file-api'
};

// Diagnostic functions
async function checkFileExists(filePath) {
    try {
        await fs.access(filePath);
        return true;
    } catch {
        return false;
    }
}

async function checkProcessRunning() {
    try {
        const { stdout } = await execAsync(`ps aux | grep -E "(node|${config.appName})" | grep -v grep`);
        return stdout.trim().length > 0;
    } catch {
        return false;
    }
}

async function checkPortListening() {
    try {
        const { stdout } = await execAsync(`netstat -tlnp 2>/dev/null | grep :${config.port} || ss -tlnp 2>/dev/null | grep :${config.port} || lsof -i :${config.port} 2>/dev/null`);
        return stdout.trim().length > 0;
    } catch {
        return false;
    }
}

async function checkHtaccess() {
    const htaccessPath = '.htaccess';
    const exists = await checkFileExists(htaccessPath);
    
    if (!exists) {
        console.log('❌ .htaccess file not found');
        return false;
    }
    
    try {
        const content = await fs.readFile(htaccessPath, 'utf8');
        const hasRewriteEngine = content.includes('RewriteEngine On');
        const hasProxyRule = content.includes('RewriteRule') && content.includes('localhost');
        
        console.log('✅ .htaccess file exists');
        console.log('   RewriteEngine On:', hasRewriteEngine ? '✅' : '❌');
        console.log('   Proxy rule:', hasProxyRule ? '✅' : '❌');
        
        return hasRewriteEngine && hasProxyRule;
    } catch (error) {
        console.log('❌ Error reading .htaccess:', error.message);
        return false;
    }
}

async function checkNodeApp() {
    const serverPath = 'server.js';
    const packagePath = 'package.json';
    
    const serverExists = await checkFileExists(serverPath);
    const packageExists = await checkFileExists(packagePath);
    
    console.log('📁 Application Files:');
    console.log('   server.js:', serverExists ? '✅' : '❌');
    console.log('   package.json:', packageExists ? '✅' : '❌');
    
    if (packageExists) {
        try {
            const packageJson = JSON.parse(await fs.readFile(packagePath, 'utf8'));
            console.log('   App name:', packageJson.name || 'Not specified');
            console.log('   Main file:', packageJson.main || 'Not specified');
        } catch (error) {
            console.log('   ❌ Error reading package.json');
        }
    }
    
    return serverExists && packageExists;
}

async function checkDirectories() {
    const dirs = ['uploads', 'logs', 'node_modules'];
    const results = {};
    
    for (const dir of dirs) {
        results[dir] = await checkFileExists(dir);
    }
    
    console.log('📁 Directories:');
    console.log('   uploads:', results.uploads ? '✅' : '❌');
    console.log('   logs:', results.logs ? '✅' : '❌');
    console.log('   node_modules:', results.node_modules ? '✅' : '❌');
    
    return results;
}

async function checkEnvironment() {
    console.log('🌍 Environment:');
    console.log('   Node.js version:', process.version);
    console.log('   Platform:', process.platform);
    console.log('   Architecture:', process.arch);
    console.log('   Current directory:', process.cwd());
    console.log('   NODE_ENV:', process.env.NODE_ENV || 'Not set');
    console.log('   PORT:', process.env.PORT || 'Not set (using 3000)');
}

async function checkPM2() {
    try {
        const { stdout } = await execAsync('pm2 --version');
        console.log('✅ PM2 is installed:', stdout.trim());
        
        const { stdout: status } = await execAsync('pm2 status --no-daemon');
        const hasApp = status.includes(config.appName);
        console.log('   App running:', hasApp ? '✅' : '❌');
        
        return hasApp;
    } catch (error) {
        console.log('❌ PM2 not installed or not accessible');
        return false;
    }
}

async function testLocalConnection() {
    try {
        const { stdout } = await execAsync(`curl -s -o /dev/null -w "%{http_code}" http://localhost:${config.port}/media/health`);
        const statusCode = parseInt(stdout);
        
        if (statusCode === 200) {
            console.log('✅ Local connection successful (HTTP 200)');
            return true;
        } else {
            console.log(`❌ Local connection failed (HTTP ${statusCode})`);
            return false;
        }
    } catch (error) {
        console.log('❌ Local connection failed (Connection refused)');
        return false;
    }
}

async function generateReport() {
    console.log('\n📊 Diagnostic Report');
    console.log('===================');
    
    // Check environment
    await checkEnvironment();
    console.log('');
    
    // Check files
    const appFiles = await checkNodeApp();
    console.log('');
    
    // Check directories
    const dirs = await checkDirectories();
    console.log('');
    
    // Check .htaccess
    const htaccess = await checkHtaccess();
    console.log('');
    
    // Check if app is running
    const processRunning = await checkProcessRunning();
    const portListening = await checkPortListening();
    const pm2Running = await checkPM2();
    
    console.log('🔄 Application Status:');
    console.log('   Process running:', processRunning ? '✅' : '❌');
    console.log('   Port listening:', portListening ? '✅' : '❌');
    console.log('   PM2 running:', pm2Running ? '✅' : '❌');
    console.log('');
    
    // Test local connection
    const localConnection = await testLocalConnection();
    console.log('');
    
    // Generate recommendations
    console.log('💡 Recommendations:');
    console.log('===================');
    
    if (!appFiles) {
        console.log('❌ Missing application files - Upload server.js and package.json');
    }
    
    if (!dirs.node_modules) {
        console.log('❌ Missing dependencies - Run: npm install --production');
    }
    
    if (!htaccess) {
        console.log('❌ Missing or invalid .htaccess - Run: node cpanel-routing-fix.js');
    }
    
    if (!processRunning || !portListening) {
        console.log('❌ Application not running - Start with: ./start.sh or pm2 start ecosystem.config.js');
    }
    
    if (!localConnection) {
        console.log('❌ Local connection failed - Check if Node.js app is running on port', config.port);
    }
    
    if (appFiles && dirs.node_modules && htaccess && processRunning && portListening && localConnection) {
        console.log('✅ All checks passed - The issue might be with cPanel proxy configuration');
        console.log('   Contact your hosting provider about proxy settings');
    }
    
    console.log('\n🔧 Quick Fix Commands:');
    console.log('=====================');
    console.log('1. Run routing fix: node cpanel-routing-fix.js');
    console.log('2. Install dependencies: npm install --production');
    console.log('3. Start application: ./start.sh');
    console.log('4. Test locally: curl http://localhost:' + config.port + '/media/health');
    console.log('5. Test remotely: curl http://' + config.domain + '/media/health');
    
    console.log('\n🏢 Powered by DexPro');
}

// Run diagnostics
generateReport().catch(console.error); 