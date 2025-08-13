#!/usr/bin/env node

// DexPro File Serve API - Log Viewer
// This script helps monitor logs in real-time

const fs = require('fs-extra');
const path = require('path');
const readline = require('readline');

console.log('📊 DexPro File Serve API - Log Viewer');
console.log('=====================================');

const logDir = path.join(__dirname, 'logs');
const logFiles = {
    debug: path.join(logDir, 'debug.log'),
    error: path.join(logDir, 'error.log'),
    access: path.join(logDir, 'access.log')
};

// Colors for different log levels
const colors = {
    DEBUG: '\x1b[36m', // Cyan
    ERROR: '\x1b[31m', // Red
    ACCESS: '\x1b[32m', // Green
    INFO: '\x1b[33m',  // Yellow
    reset: '\x1b[0m'
};

// Check if log files exist
function checkLogFiles() {
    console.log('📁 Checking log files...\n');
    
    Object.entries(logFiles).forEach(([name, filePath]) => {
        if (fs.existsSync(filePath)) {
            const stats = fs.statSync(filePath);
            const size = (stats.size / 1024).toFixed(2);
            console.log(`✅ ${name}.log - ${size} KB`);
        } else {
            console.log(`❌ ${name}.log - Not found`);
        }
    });
    console.log('');
}

// Display recent logs
function showRecentLogs(type = 'all', lines = 20) {
    console.log(`📋 Recent ${type} logs (last ${lines} lines):\n`);
    
    Object.entries(logFiles).forEach(([name, filePath]) => {
        if (type !== 'all' && type !== name) return;
        
        if (fs.existsSync(filePath)) {
            console.log(`${colors[name.toUpperCase()]}=== ${name.toUpperCase()} LOG ===${colors.reset}`);
            
            try {
                const content = fs.readFileSync(filePath, 'utf8');
                const logLines = content.split('\n').filter(line => line.trim());
                const recentLines = logLines.slice(-lines);
                
                recentLines.forEach(line => {
                    console.log(line);
                });
            } catch (error) {
                console.log(`Error reading ${name}.log:`, error.message);
            }
            
            console.log('');
        }
    });
}

// Monitor logs in real-time
function monitorLogs(type = 'all') {
    console.log(`🔍 Monitoring ${type} logs in real-time... (Press Ctrl+C to stop)\n`);
    
    const watchers = [];
    
    Object.entries(logFiles).forEach(([name, filePath]) => {
        if (type !== 'all' && type !== name) return;
        
        if (fs.existsSync(filePath)) {
            console.log(`${colors[name.toUpperCase()]}📡 Monitoring ${name}.log${colors.reset}`);
            
            // Read the last few lines to show current state
            try {
                const content = fs.readFileSync(filePath, 'utf8');
                const lines = content.split('\n').filter(line => line.trim());
                const lastLines = lines.slice(-5);
                
                if (lastLines.length > 0) {
                    console.log(`   Last ${lastLines.length} entries:`);
                    lastLines.forEach(line => {
                        console.log(`   ${line}`);
                    });
                }
            } catch (error) {
                console.log(`   Error reading initial content: ${error.message}`);
            }
            
            // Watch for new entries
            const watcher = fs.watch(filePath, (eventType, filename) => {
                if (eventType === 'change') {
                    try {
                        const content = fs.readFileSync(filePath, 'utf8');
                        const lines = content.split('\n').filter(line => line.trim());
                        const lastLine = lines[lines.length - 1];
                        
                        if (lastLine) {
                            const timestamp = new Date().toISOString();
                            console.log(`${colors[name.toUpperCase()]}[${timestamp}] ${name.toUpperCase()}:${colors.reset} ${lastLine}`);
                        }
                    } catch (error) {
                        console.log(`Error reading new log entry: ${error.message}`);
                    }
                }
            });
            
            watchers.push(watcher);
        }
    });
    
    // Handle cleanup on exit
    process.on('SIGINT', () => {
        console.log('\n🛑 Stopping log monitoring...');
        watchers.forEach(watcher => watcher.close());
        process.exit(0);
    });
}

// Parse and format log entries
function parseLogEntry(line) {
    try {
        // Extract timestamp and level from log format: [timestamp] [level] [PID:pid] message | data
        const match = line.match(/\[([^\]]+)\] \[([^\]]+)\] \[PID:(\d+)\] (.+)/);
        if (match) {
            return {
                timestamp: match[1],
                level: match[2],
                pid: match[3],
                message: match[4]
            };
        }
    } catch (error) {
        // If parsing fails, return the raw line
    }
    
    return { raw: line };
}

// Show log statistics
function showLogStats() {
    console.log('📊 Log Statistics:\n');
    
    Object.entries(logFiles).forEach(([name, filePath]) => {
        if (fs.existsSync(filePath)) {
            try {
                const content = fs.readFileSync(filePath, 'utf8');
                const lines = content.split('\n').filter(line => line.trim());
                
                // Count different log levels
                const levelCounts = {};
                lines.forEach(line => {
                    const entry = parseLogEntry(line);
                    if (entry.level) {
                        levelCounts[entry.level] = (levelCounts[entry.level] || 0) + 1;
                    }
                });
                
                const stats = fs.statSync(filePath);
                const size = (stats.size / 1024).toFixed(2);
                
                console.log(`${colors[name.toUpperCase()]}${name.toUpperCase()} LOG:${colors.reset}`);
                console.log(`   Size: ${size} KB`);
                console.log(`   Total entries: ${lines.length}`);
                
                if (Object.keys(levelCounts).length > 0) {
                    console.log(`   Level breakdown:`);
                    Object.entries(levelCounts).forEach(([level, count]) => {
                        console.log(`     ${level}: ${count}`);
                    });
                }
                console.log('');
            } catch (error) {
                console.log(`Error reading ${name}.log stats: ${error.message}\n`);
            }
        }
    });
}

// Clear logs
function clearLogs(type = 'all') {
    console.log(`🗑️ Clearing ${type} logs...\n`);
    
    Object.entries(logFiles).forEach(([name, filePath]) => {
        if (type !== 'all' && type !== name) return;
        
        try {
            fs.writeFileSync(filePath, '');
            console.log(`✅ Cleared ${name}.log`);
        } catch (error) {
            console.log(`❌ Error clearing ${name}.log: ${error.message}`);
        }
    });
    console.log('');
}

// Show help
function showHelp() {
    console.log('📖 Log Viewer Commands:');
    console.log('======================');
    console.log('node view-logs.js check          - Check log files');
    console.log('node view-logs.js recent [type]  - Show recent logs (debug/error/access/all)');
    console.log('node view-logs.js monitor [type] - Monitor logs in real-time');
    console.log('node view-logs.js stats          - Show log statistics');
    console.log('node view-logs.js clear [type]   - Clear logs');
    console.log('node view-logs.js help           - Show this help');
    console.log('');
    console.log('Examples:');
    console.log('  node view-logs.js recent error');
    console.log('  node view-logs.js monitor debug');
    console.log('  node view-logs.js clear all');
    console.log('');
}

// Main function
function main() {
    const command = process.argv[2] || 'help';
    const type = process.argv[3] || 'all';
    
    switch (command) {
        case 'check':
            checkLogFiles();
            break;
        case 'recent':
            showRecentLogs(type, 20);
            break;
        case 'monitor':
            monitorLogs(type);
            break;
        case 'stats':
            showLogStats();
            break;
        case 'clear':
            clearLogs(type);
            break;
        case 'help':
        default:
            showHelp();
            break;
    }
}

// Run the script
main(); 