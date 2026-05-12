const axios = require('axios');
require('dotenv').config();

const API_URL = `http://localhost:${process.env.PORT || 5000}/api`;

async function test() {
    console.log('Starting system verification...');
    
    try {
        // 1. Test Health Check
        console.log('Testing Health Check...');
        const health = await axios.get(`${API_URL}/health`);
        console.log('Health Check Status:', health.data.status);

        // 2. Test Login
        console.log('Testing Login...');
        const login = await axios.post(`${API_URL}/auth/login`, {
            email: 'admin@anids.com',
            password: 'admin123'
        });
        const token = login.data.token;
        console.log('Login successful, token received.');

        // 3. Test Get Items
        console.log('Testing Get Items...');
        const items = await axios.get(`${API_URL}/items`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        console.log(`Successfully fetched ${items.data.length} items.`);

        // 4. Test Get Profile
        console.log('Testing Get Profile...');
        const profile = await axios.get(`${API_URL}/auth/profile`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        console.log('Profile fetched:', profile.data.name, '(', profile.data.role, ')');

        console.log('System verification PASSED.');
        process.exit(0);
    } catch (error) {
        console.error('System verification FAILED:');
        if (error.response) {
            console.error('Response Status:', error.response.status);
            console.error('Response Data:', error.response.data);
        } else {
            console.error('Error Message:', error.message);
        }
        process.exit(1);
    }
}

// Wait a bit for server to be ready if it was just started
setTimeout(test, 2000);
