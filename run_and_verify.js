const { spawn } = require('child_process');
const axios = require('axios');
const path = require('path');

async function run() {
    console.log('Starting server...');
    const server = spawn('node', [path.join(__dirname, 'server', 'server.js')], {
        stdio: 'inherit',
        shell: true
    });

    // Wait for server to start
    console.log('Waiting for server to be ready...');
    let ready = false;
    for (let i = 0; i < 10; i++) {
        try {
            await axios.get('http://localhost:5000/api/health');
            ready = true;
            break;
        } catch (e) {
            await new Promise(resolve => setTimeout(resolve, 1000));
        }
    }

    if (!ready) {
        console.error('Server failed to start in time');
        server.kill();
        process.exit(1);
    }

    console.log('Server is ready. Running verification...');
    try {
        const response = await axios.post('http://localhost:5000/api/auth/login', {
            email: 'admin@anids.com',
            password: 'admin123'
        });
        
        console.log('Login successful!');
        console.log('Token:', response.data.token);
        
        const token = response.data.token;
        const itemsRes = await axios.get('http://localhost:5000/api/items', {
            headers: { Authorization: `Bearer ${token}` }
        });
        console.log('Items count:', itemsRes.data.length);
        
        console.log('Verification PASSED');
        server.kill();
        process.exit(0);
    } catch (error) {
        console.error('Verification FAILED');
        if (error.response) {
            console.error('Status:', error.response.status);
            console.error('Data:', error.response.data);
        } else {
            console.error('Error:', error.message);
        }
        server.kill();
        process.exit(1);
    }
}

run();
