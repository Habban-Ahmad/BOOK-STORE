const express = require('express');
const router = express.Router();
const Book = require('../models/Book.js');
// 1. GET ALL BOOKS (with Optional Search & Pagination)
router.get('/', async (req, res, next) => {
    try {
        const { author, genre, page = 1, limit = 10 } = req.query;
        let query = {};

        // Search features
        if (author) {
            query.author = { $regex: author, $options: 'i' }; // Case-insensitive search
        }
        if (genre) {
            query.genre = { $regex: genre, $options: 'i' };
        }

        // Pagination calculations
        const skip = (parseInt(page) - 1) * parseInt(limit);

        const books = await Book.find(query)
                                .skip(skip)
                                .limit(parseInt(limit));
                                
        const totalBooks = await Book.countDocuments(query);

        res.status(200).json({
            success: true,
            count: books.length,
            pagination: {
                totalBooks,
                currentPage: parseInt(page),
                totalPages: Math.ceil(totalBooks / limit)
            },
            data: books
        });
    } catch (error) {
        next(error);
    }
});

// 2. GET SINGLE BOOK BY ID
router.get('/:id', async (req, res, next) => {
    try {
        const book = await Book.findById(req.params.id);
        if (!book) {
            return res.status(404).json({ success: false, error: 'Book not found' });
        }
        res.status(200).json({ success: true, data: book });
    } catch (error) {
        next(error); // Passes invalid ID format errors to global error handler
    }
});

// 3. ADD A NEW BOOK (with explicit field validation)
router.post('/', async (req, res, next) => {
    try {
        const { title, author, price, genre, publishedDate, inStock } = req.body;

        // Manual validation check before reaching Mongoose to explicitly handle 400 Bad Requests
        if (!title || !author || price === undefined) {
            return res.status(400).json({
                success: false,
                error: 'Please include all required fields: title, author, and price.'
            });
        }

        const newBook = await Book.create({ title, author, price, genre, publishedDate, inStock });
        res.status(201).json({ success: true, data: newBook });
    } catch (error) {
        next(error);
    }
});

// 4. UPDATE AN EXISTING BOOK BY ID
router.put('/:id', async (req, res, next) => {
    try {
        const { title, author, price } = req.body;

        // Validate required fields if they are passed in for an update
        if (title === '' || author === '' || price === '') {
            return res.status(400).json({
                success: false,
                error: 'Required fields (title, author, price) cannot be empty.'
            });
        }

        const updatedBook = await Book.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true
        });

        if (!updatedBook) {
            return res.status(404).json({ success: false, error: 'Book not found' });
        }

        res.status(200).json({ success: true, data: updatedBook });
    } catch (error) {
        next(error);
    }
});

// 5. DELETE A BOOK BY ID
router.delete('/:id', async (req, res, next) => {
    try {
        const deletedBook = await Book.findByIdAndDelete(req.params.id);
        if (!deletedBook) {
            return res.status(404).json({ success: false, error: 'Book not found' });
        }
        res.status(200).json({ success: true, message: 'Book successfully deleted' });
    } catch (error) {
        next(error);
    }
});

module.exports = router;