const express = require('express');
const connectDatabase = require('./config/db');

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/', (req, res) => {
    res.status(200).json({
        message: 'Komik API is running',
        endpoints: [
            'POST /api/register',
            'POST /api/login',
            'GET /api/komik',
            'GET /api/komik/:id',
            'POST /api/komik',
            'PUT /api/komik/:id',
            'DELETE /api/komik/:id',
        ],
    });
});

let databaseReady = false;
let databasePromise = null;

app.use('/api', async (req, res, next) => {
    try {
        if (!databaseReady) {
            if (!databasePromise) {
                databasePromise = connectDatabase();
            }
            await databasePromise;
            databaseReady = true;
        }

        next();
    } catch (error) {
        console.error('Database initialization failed:', error.message);

        databasePromise = null;

        return res.status(500).json({
            message: 'Database initialization failed',
            error: error.message,
        });
    }
});

app.use('/api', require('./routes/api'));

if (require.main === module) {
    const PORT = process.env.PORT || 3000;
    app.listen(PORT, () => {
        console.log(`Server running on http://localhost:${PORT}`);
    });
}

module.exports = app;