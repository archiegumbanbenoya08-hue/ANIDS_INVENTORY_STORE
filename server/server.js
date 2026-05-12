require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

const authRoutes = require('./routes/authRoutes');
const itemRoutes = require('./routes/itemRoutes');
const stockRoutes = require('./routes/stockRoutes');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Redirect root to welcome page
app.get('/', (req, res) => {
    res.redirect('/welcome.html');
});

// Static files for frontend
app.use(express.static(path.join(__dirname, '../client')));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/items', itemRoutes);
app.use('/api/stock', stockRoutes);

// Health check endpoint
const db = require('./config/db');
app.get('/api/health', async (req, res) => {
    const start = Date.now();
    try {
        await db.execute('SELECT 1');
        const latency = Date.now() - start;
        res.json({ status: 'Connected', latency: `${latency}ms` });
    } catch (err) {
        res.status(500).json({ status: 'Disconnected', error: err.message });
    }
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ message: 'Something went wrong!' });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, async () => {
    console.log(`Server running on port ${PORT}`);
    
    // Auto-launch Microsoft Edge
    try {
        const open = (await import('open')).default;
        await open(`http://localhost:${PORT}/welcome.html`, { app: { name: 'msedge' } });
        console.log('Microsoft Edge launched successfully');
    } catch (err) {
        console.error('Failed to launch Microsoft Edge:', err);
    }
});

// Auto-shutdown pattern for safety
setTimeout(() => {
    console.log("Shutting down server after 5 minutes...");
    process.exit(0);
}, 300000);
