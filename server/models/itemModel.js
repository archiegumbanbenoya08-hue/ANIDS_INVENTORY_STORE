const db = require('../config/db');

class Item {
    static async findAll() {
        const [rows] = await db.execute('SELECT * FROM items ORDER BY created_at DESC');
        return rows;
    }

    static async findById(id) {
        const [rows] = await db.execute('SELECT * FROM items WHERE id = ?', [id]);
        return rows[0];
    }

    static async create(data) {
        const { item_name, description, category, quantity, min_stock_level } = data;
        
        // Use default values to prevent "Bind parameters must not contain undefined"
        const [result] = await db.execute(
            'INSERT INTO items (item_name, description, category, quantity, min_stock_level) VALUES (?, ?, ?, ?, ?)',
            [
                item_name || '', 
                description || null, 
                category || null, 
                quantity || 0, 
                min_stock_level || 5
            ]
        );
        return result.insertId;
    }

    static async update(id, data) {
        const { item_name, description, category, min_stock_level } = data;
        
        // Use default values or current values to prevent "Bind parameters must not contain undefined"
        const [result] = await db.execute(
            'UPDATE items SET item_name = ?, description = ?, category = ?, min_stock_level = ? WHERE id = ?',
            [
                item_name || '', 
                description || null, 
                category || null, 
                min_stock_level || 5, 
                id
            ]
        );
        return result.affectedRows > 0;
    }

    static async delete(id) {
        const [result] = await db.execute('DELETE FROM items WHERE id = ?', [id]);
        return result.affectedRows > 0;
    }
}

module.exports = Item;
