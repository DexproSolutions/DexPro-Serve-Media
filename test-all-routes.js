#!/usr/bin/env node

const http = require('http');

const BASE_URL = 'http://localhost:3000';
const COMPANY_NAME = 'DexPro';

console.log('🧪 Testing all DexPro File Serve API routes...\n');

// Test configuration
const tests = [
    {
        name: 'Root Endpoint',
        path: '/',
        method: 'GET',
        expectedStatus: 200,
        expectedCompany: COMPANY_NAME
    },
    {
        name: 'Media Router Root',
        path: '/media',
        method: 'GET',
        expectedStatus: 200,
        expectedCompany: COMPANY_NAME
    },
    {
        name: 'Health Check',
        path: '/media/health',
        method: 'GET',
        expectedStatus: 200,
        expectedCompany: COMPANY_NAME
    },
    {
        name: 'Test Endpoint',
        path: '/media/test',
        method: 'GET',
        expectedStatus: 200,
        expectedCompany: COMPANY_NAME
    },
    {
        name: 'Upload Endpoint Info',
        path: '/media/upload',
        method: 'GET',
        expectedStatus: 200,
        expectedCompany: COMPANY_NAME
    },
    {
        name: 'Files List',
        path: '/media/files',
        method: 'GET',
        expectedStatus: 200,
        expectedCompany: COMPANY_NAME
    },
    {
        name: 'Statistics',
        path: '/media/stats',
        method: 'GET',
        expectedStatus: 200,
        expectedCompany: COMPANY_NAME
    }
];

// Helper function to make HTTP requests
function makeRequest(path, method = 'GET') {
    return new Promise((resolve, reject) => {
        const url = new URL(path, BASE_URL);
        const options = {
            hostname: url.hostname,
            port: url.port,
            path: url.pathname,
            method: method,
            headers: {
                'User-Agent': 'DexPro-Test-Script/1.0'
            }
        };

        const req = http.request(options, (res) => {
            let data = '';
            res.on('data', (chunk) => {
                data += chunk;
            });
            res.on('end', () => {
                try {
                    const jsonData = JSON.parse(data);
                    resolve({
                        status: res.statusCode,
                        data: jsonData,
                        headers: res.headers
                    });
                } catch (error) {
                    resolve({
                        status: res.statusCode,
                        data: data,
                        headers: res.headers,
                        parseError: error.message
                    });
                }
            });
        });

        req.on('error', (error) => {
            reject(error);
        });

        req.setTimeout(5000, () => {
            req.destroy();
            reject(new Error('Request timeout'));
        });

        req.end();
    });
}

// Run tests
async function runTests() {
    let passedTests = 0;
    let failedTests = 0;
    const results = [];

    for (const test of tests) {
        console.log(`🔍 Testing: ${test.name}`);
        console.log(`   URL: ${test.method} ${BASE_URL}${test.path}`);
        
        try {
            const response = await makeRequest(test.path, test.method);
            
            const statusMatch = response.status === test.expectedStatus;
            const companyMatch = response.data && response.data.company === test.expectedCompany;
            const successMatch = response.data && response.data.success === true;
            
            if (statusMatch && companyMatch && successMatch) {
                console.log(`   ✅ PASS - Status: ${response.status}, Company: ${response.data.company}`);
                passedTests++;
            } else {
                console.log(`   ❌ FAIL - Status: ${response.status} (expected ${test.expectedStatus})`);
                console.log(`      Company: ${response.data?.company || 'N/A'} (expected ${test.expectedCompany})`);
                console.log(`      Success: ${response.data?.success || 'N/A'} (expected true)`);
                failedTests++;
            }
            
            results.push({
                test: test.name,
                status: response.status,
                expectedStatus: test.expectedStatus,
                company: response.data?.company,
                success: response.data?.success,
                passed: statusMatch && companyMatch && successMatch
            });
            
        } catch (error) {
            console.log(`   ❌ ERROR - ${error.message}`);
            failedTests++;
            results.push({
                test: test.name,
                error: error.message,
                passed: false
            });
        }
        
        console.log('');
    }

    // Summary
    console.log('📊 Test Results Summary:');
    console.log('========================');
    console.log(`✅ Passed: ${passedTests}`);
    console.log(`❌ Failed: ${failedTests}`);
    console.log(`📈 Success Rate: ${((passedTests / tests.length) * 100).toFixed(1)}%`);
    
    if (failedTests > 0) {
        console.log('\n❌ Failed Tests:');
        results.filter(r => !r.passed).forEach(result => {
            console.log(`   - ${result.test}: ${result.error || `Status ${result.status} (expected ${result.expectedStatus})`}`);
        });
    }
    
    if (passedTests === tests.length) {
        console.log('\n🎉 All tests passed! The API is working correctly.');
    } else {
        console.log('\n🔧 Some tests failed. Please check the server logs for more details.');
    }
    
    return results;
}

// Check if server is running first
async function checkServer() {
    try {
        const response = await makeRequest('/');
        if (response.status === 200) {
            console.log('✅ Server is running and responding');
            return true;
        }
    } catch (error) {
        console.log('❌ Server is not running or not accessible');
        console.log('   Please start the server with: npm start');
        return false;
    }
}

// Main execution
async function main() {
    const serverRunning = await checkServer();
    if (!serverRunning) {
        process.exit(1);
    }
    
    console.log('');
    await runTests();
}

main().catch(console.error); 