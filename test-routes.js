#!/usr/bin/env node

// Simple route test script
const express = require('express');
const app = express();

console.log('🧪 Testing route modules...');

// Test each route module
const routes = [
    './routes/health',
    './routes/test',
    './routes/stats',
    './routes/files',
    './routes/upload'
];

let allTestsPassed = true;

routes.forEach(routePath => {
    try {
        const route = require(routePath);
        console.log(`✅ ${routePath} - OK`);
    } catch (error) {
        console.log(`❌ ${routePath} - ERROR: ${error.message}`);
        allTestsPassed = false;
    }
});

// Test utilities
const utils = [
    './utils/logger',
    './utils/fileUtils'
];

utils.forEach(utilPath => {
    try {
        const util = require(utilPath);
        console.log(`✅ ${utilPath} - OK`);
    } catch (error) {
        console.log(`❌ ${utilPath} - ERROR: ${error.message}`);
        allTestsPassed = false;
    }
});

// Test middleware
try {
    const middleware = require('./middleware/errorHandler');
    console.log(`✅ ./middleware/errorHandler - OK`);
} catch (error) {
    console.log(`❌ ./middleware/errorHandler - ERROR: ${error.message}`);
    allTestsPassed = false;
}

// Test main routes index
try {
    const mainRoutes = require('./routes');
    console.log(`✅ ./routes/index.js - OK`);
} catch (error) {
    console.log(`❌ ./routes/index.js - ERROR: ${error.message}`);
    allTestsPassed = false;
}

console.log('\n📊 Test Results:');
console.log(allTestsPassed ? '🎉 All tests passed!' : '❌ Some tests failed!');

if (!allTestsPassed) {
    console.log('\n🔧 Please check the errors above and fix them.');
    process.exit(1);
} else {
    console.log('\n🚀 Ready to start the server!');
} 