const db = require('./server/config/db');

async function testConnection() {
  try {
    console.log('Testing database connectivity for all modules...');

    // 1. Test Users table
    const [users] = await db.execute('SELECT COUNT(*) as count FROM users');
    console.log(`✓ Users table connected. Count: ${users[0].count}`);

    // 2. Test Items table
    const [items] = await db.execute('SELECT COUNT(*) as count FROM items');
    console.log(`✓ Items table connected. Count: ${items[0].count}`);

    // 3. Test Stock Transactions table
    const [transactions] = await db.execute('SELECT COUNT(*) as count FROM stock_transactions');
    console.log(`✓ Stock Transactions table connected. Count: ${transactions[0].count}`);

    // 4. Test Reports table
    const [reports] = await db.execute('SELECT COUNT(*) as count FROM reports');
    console.log(`✓ Reports table connected. Count: ${reports[0].count}`);

    console.log('\nAll modules successfully connected to the database.');
    process.exit(0);
  } catch (err) {
    console.error('\n❌ Database connectivity test failed:');
    console.error(err.message);
    process.exit(1);
  }
}

testConnection();
