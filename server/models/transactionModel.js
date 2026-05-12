const db = require('../config/db');

class Transaction {
    static async create(data) {
        const { item_id, transaction_type, quantity, processed_by } = data;
        
        // Validation to prevent "Bind parameters must not contain undefined"
        if (item_id === undefined || transaction_type === undefined || quantity === undefined || processed_by === undefined) {
            throw new Error('Missing required transaction data: item_id, transaction_type, quantity, and processed_by are required.');
        }

        // Use a connection from the pool to perform a transaction
        const connection = await db.getConnection();
        try {
            await connection.beginTransaction();

            // 1. Insert the transaction record
            const [result] = await connection.execute(
                'INSERT INTO stock_transactions (item_id, transaction_type, quantity, processed_by) VALUES (?, ?, ?, ?)',
                [item_id, transaction_type, quantity, processed_by]
            );

            // 2. Update the item quantity
            const quantityChange = transaction_type === 'IN' ? Number(quantity) : -Number(quantity);
            await connection.execute(
                'UPDATE items SET quantity = quantity + ? WHERE id = ?',
                [quantityChange, item_id]
            );

            await connection.commit();
            return result.insertId;
        } catch (err) {
            await connection.rollback();
            throw err;
        } finally {
            connection.release();
        }
    }

    static async findAll() {
        const [rows] = await db.execute(`
            SELECT st.*, i.item_name, u.name as processor_name 
            FROM stock_transactions st
            JOIN items i ON st.item_id = i.id
            JOIN users u ON st.processed_by = u.id
            ORDER BY st.transaction_date DESC
        `);
        return rows;
    }

    static async getSummary() {
        const [[{ totalItems }]] = await db.execute('SELECT COUNT(*) as totalItems FROM items');
        const [[{ lowStock }]] = await db.execute('SELECT COUNT(*) as lowStock FROM items WHERE quantity <= min_stock_level AND quantity > 0');
        const [[{ outOfStock }]] = await db.execute('SELECT COUNT(*) as outOfStock FROM items WHERE quantity = 0');
        const [[{ recentTransactions }]] = await db.execute('SELECT COUNT(*) as recentTransactions FROM stock_transactions WHERE transaction_date >= DATE_SUB(NOW(), INTERVAL 7 DAY)');

        return { totalItems, lowStock, outOfStock, recentTransactions };
    }
}

module.exports = Transaction;
