const { spawn } = require('child_process');
const http = require('http');
const path = require('path');

function checkServer() {
    return new Promise((resolve) => {
        const req = http.get('http://localhost:5000/api/health', (res) => {
            resolve(res.statusCode === 200);
        });
        req.on('error', () => resolve(false));
        req.end();
    });
}

async function run() {
    console.log('Starting server...');
    const server = spawn('node', [path.join(__dirname, 'server', 'server.js')], {
        stdio: 'pipe',
        shell: true
    });

    server.stdout.on('data', (data) => console.log(`[SERVER]: ${data}`));
    server.stderr.on('data', (data) => console.error(`[SERVER ERROR]: ${data}`));

    console.log('Waiting for server to be ready...');
    let ready = false;
    for (let i = 0; i < 15; i++) {
        ready = await checkServer();
        if (ready) break;
        await new Promise(r => setTimeout(r, 1000));
    }

    if (!ready) {
        console.error('Server failed to start or health check failed');
        server.kill();
        process.exit(1);
    }

    console.log('Server is ready. Running verification...');
    // We'll use a simple fetch-like check with http module to avoid axios dependency issues if any
    const loginData = JSON.stringify({ email: 'admin@anids.com', password: 'admin123' });
    const options = {
        hostname: 'localhost',
        port: 5000,
        path: '/api/auth/login',
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Content-Length': loginData.length
        }
    };

    const req = http.request(options, (res) => {
        let body = '';
        res.on('data', (chunk) => body += chunk);
        res.on('end', () => {
            console.log('Login Response Status:', res.statusCode);
            console.log('Login Response Body:', body);
            if (res.statusCode === 200) {
                console.log('Verification PASSED');
                server.kill();
                process.exit(0);
            } else {
                console.error('Verification FAILED');
                server.kill();
                process.exit(1);
            }
        });
    });

    req.on('error', (e) => {
        console.error('Request Error:', e.message);
        server.kill();
        process.exit(1);
    });

    req.write(loginData);
    req.end();
}

run();
