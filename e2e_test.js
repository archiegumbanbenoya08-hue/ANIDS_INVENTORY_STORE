const axios = require('axios');
const { spawn } = require('child_process');
const path = require('path');

const BASE_URL = 'http://localhost:5000/api';
let serverProcess;

async function startServer() {
  return new Promise((resolve, reject) => {
    console.log('Starting server...');
    serverProcess = spawn('node', [path.join(__dirname, 'server', 'server.js')], {
      stdio: 'inherit',
      shell: true
    });

    // Wait for server to be ready
    setTimeout(resolve, 3000);
  });
}

async function runTests() {
  let token;
  let itemId;

  try {
    // 1. Login
    console.log('Testing Login...');
    const loginRes = await axios.post(`${BASE_URL}/auth/login`, {
      email: 'admin@anids.com',
      password: 'admin123'
    });
    token = loginRes.data.token;
    console.log('✓ Login successful');

    const authHeader = { headers: { Authorization: `Bearer ${token}` } };

    // 2. Create Item
    console.log('Testing Item Creation...');
    const itemRes = await axios.post(`${BASE_URL}/items`, {
      item_name: 'Test Item',
      description: 'E2E Test Description',
      category: 'Electronics',
      quantity: 10,
      min_stock_level: 5
    }, authHeader);
    itemId = itemRes.data.id;
    console.log(`✓ Item created with ID: ${itemId}`);

    // 3. Stock IN
    console.log('Testing Stock IN...');
    await axios.post(`${BASE_URL}/stock/in`, {
      item_id: itemId,
      quantity: 5
    }, authHeader);
    console.log('✓ Stock IN successful');

    // 4. Verify Quantity
    const getRes = await axios.get(`${BASE_URL}/items/${itemId}`, authHeader);
    if (getRes.data.quantity !== 15) throw new Error(`Quantity mismatch: expected 15, got ${getRes.data.quantity}`);
    console.log('✓ Quantity verified (15)');

    // 5. Stock OUT
    console.log('Testing Stock OUT...');
    await axios.post(`${BASE_URL}/stock/out`, {
      item_id: itemId,
      quantity: 7
    }, authHeader);
    console.log('✓ Stock OUT successful');

    // 6. Verify Quantity again
    const getRes2 = await axios.get(`${BASE_URL}/items/${itemId}`, authHeader);
    if (getRes2.data.quantity !== 8) throw new Error(`Quantity mismatch: expected 8, got ${getRes2.data.quantity}`);
    console.log('✓ Quantity verified (8)');

    // 7. Dashboard Summary
    console.log('Testing Dashboard Summary...');
    const dashRes = await axios.get(`${BASE_URL}/stock/summary`, authHeader);
    console.log('✓ Dashboard summary retrieved:', dashRes.data);

    // 8. Delete Item
    console.log('Testing Item Deletion...');
    await axios.delete(`${BASE_URL}/items/${itemId}`, authHeader);
    console.log('✓ Item deleted');

    console.log('\nALL E2E TESTS PASSED SUCCESSFULLY!');
    return true;
  } catch (error) {
    console.error('\nE2E TEST FAILED:');
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Data:', error.response.data);
    } else {
      console.error('Message:', error.message);
    }
    return false;
  }
}

async function main() {
  await startServer();
  const success = await runTests();
  
  console.log('Shutting down server...');
  if (serverProcess) {
    spawn('taskkill', ['/pid', serverProcess.pid, '/f', '/t']);
  }
  
  process.exit(success ? 0 : 1);
}

main();
