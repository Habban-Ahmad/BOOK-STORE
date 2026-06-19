const express = require('express');
const mongoose = require('mongoose');
require('dotenv').config();

const bookRoutes = require('./routes/books');

const app = express();

// Body parser middleware for handling JSON payloads
app.use(express.json());

// --- REQUIREMENT 4: CUSTOM LOGGING MIDDLEWARE ---
app.use((req, res, next) => {
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] ${req.method} request made to: ${req.originalUrl}`);
    next();
});

// Routes mounting
app.use('/api/books', bookRoutes);

// Root route for initial verification or Vercel landing
app.get('/', (req, res) => {
    res.status(200).json({ message: "Welcome to the Online Bookstore Management API" });
});

// --- REQUIREMENT 4: GLOBAL ERROR HANDLER ---
// Catch-all route handler for 404 Not Found (invalid paths)
app.use((req, res, next) => {
    res.status(404).json({ success: false, error: 'Route not found' });
});

// Global Exception Handler Middleware
app.use((err, req, res, next) => {
    console.error(err.stack);

    // Mongoose bad Object ID format error handling
    if (err.name === 'CastError') {
        return res.status(400).json({ success: false, error: 'Resource not found. Invalid ID format.' });
    }

    // Default Fallback
    res.status(err.status || 500).json({
        success: false,
        error: err.message || 'Internal Server Error'
    });
});

// Database Connection
const PORT = process.env.PORT || 5000;

mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log('Successfully connected to MongoDB.');
        app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
    })
    .catch((err) => {
        console.error('Database connection failed:', err.message);
    });