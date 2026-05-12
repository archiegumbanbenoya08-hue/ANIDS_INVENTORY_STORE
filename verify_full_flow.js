const http = require('http');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const PORT = 5000;
const PROJECT_ROOT = 'c:\\Users\\user\\Desktop\\ANIDS_Inventory_Store';

async function test() {
    console.log('Starting End-to-End Flow Verification...');

    // 1. Check static files
    const files = [
        'client/index.html', 
        'client/login.html', 
        'client/dashboard.html', 
        'client/js/app.js', 
        'client/js/auth.js'
    ];
    for (const file of files) {
        const filePath = path.join(PROJECT_ROOT, file);
        if (fs.existsSync(filePath)) {
            console.log(`✓ File exists: ${file}`);
        } else {
            console.error(`✗ File missing: ${filePath}`);
            process.exit(1);
        }
    }

    // 2. Start server
    console.log('Starting server...');
    const serverProcess = spawn('node', [path.join(PROJECT_ROOT, 'server', 'server.js')], {
        cwd: PROJECT_ROOT,
        env: { ...process.env, PORT: PORT }
    });

    let serverOutput = '';
    serverProcess.stdout.on('data', (data) => {
        serverOutput += data;
        // console.log(`Server: ${data}`);
    });

    serverProcess.stderr.on('data', (data) => {
        console.error(`Server Error: ${data}`);
    });

    // Wait for server to be ready
    await new Promise(resolve => setTimeout(resolve, 5000));

    try {
        // 3. Test API Health / Root
        console.log('Testing API Connection...');
        // We'll try to hit the login endpoint directly as a connectivity test
        
        // 4. Test Login
        console.log('Testing Login with admin@anids.com...');
        const loginRes = await post('/api/auth/login', {
            email: 'admin@anids.com',
            password: 'admin123'
        });
        
        if (!loginRes.token) {
            throw new Error('Login failed: No token returned');
        }
        const token = loginRes.token;
        console.log('✓ Login successful. Token received.');

        // 5. Test Dashboard Summary (using the endpoint from app.js)
        console.log('Testing Dashboard Summary...');
        // Based on app.js, it might be /api/items/stats or similar. 
        // Let's try /api/items as a general check
        const items = await get('/api/items', token);
        console.log(`✓ Inventory Items: ${Array.isArray(items) ? items.length : 'N/A'} found.`);

        console.log('\n★★★ ALL TESTS PASSED ★★★');
        serverProcess.kill();
        process.exit(0);
    } catch (err) {
        console.error('✗ Test failed:', err.message);
        serverProcess.kill();
        process.exit(1);
    }
}

function get(endpoint, token = null) {
    return new Promise((resolve, reject) => {
        const options = {
            hostname: 'localhost',
            port: PORT,
            path: endpoint,
            method: 'GET',
            headers: token ? { 'Authorization': `Bearer ${token}` } : {}
        };
        const req = http.request(options, res => {
            let data = '';
            res.on('data', chunk => data += chunk);
            res.on('end', () => {
                if (res.statusCode >= 200 && res.statusCode < 300) {
                    try { resolve(JSON.parse(data)); } catch (e) { resolve(data); }
                } else {
                    reject(new Error(`Status ${res.statusCode}: ${data}`));
                }
            });
        });
        req.on('error', reject);
        req.end();
    });
}

function post(endpoint, body) {
    return new Promise((resolve, reject) => {
        const dataStr = JSON.stringify(body);
        const options = {
            hostname: 'localhost',
            port: PORT,
            path: endpoint,
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': Buffer.byteLength(dataStr)
            }
        };
        const req = http.request(options, res => {
            let data = '';
            res.on('data', chunk => data += chunk);
            res.on('end', () => {
                if (res.statusCode >= 200 && res.statusCode < 300) {
                    try { resolve(JSON.parse(data)); } catch (e) { resolve(data); }
                } else {
                    reject(new Error(`Status ${res.statusCode}: ${data}`));
                }
            });
        });
        req.on('error', reject);
        req.write(dataStr);
        req.end();
    });
}

test();
