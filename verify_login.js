const axios = require('axios');

async function testLogin() {
    try {
        console.log('Testing login with admin@anids.com...');
        const response = await axios.post('http://localhost:5000/api/auth/login', {
            email: 'admin@anids.com',
            password: 'admin123'
        });
        
        console.log('Login successful!');
        console.log('Token:', response.data.token);
        console.log('User:', response.data.user);
        
        const token = response.data.token;
        
        console.log('Testing health check...');
        const healthRes = await axios.get('http://localhost:5000/api/health');
        console.log('Health Check:', healthRes.data);
        
        console.log('Testing items fetch...');
        const itemsRes = await axios.get('http://localhost:5000/api/items', {
            headers: { Authorization: `Bearer ${token}` }
        });
        console.log('Items count:', itemsRes.data.length);
        
    } catch (error) {
        console.error('Test failed:');
        if (error.response) {
            console.error('Status:', error.response.status);
            console.error('Data:', error.response.data);
        } else {
            console.error('Error:', error.message);
        }
        process.exit(1);
    }
}

testLogin();
