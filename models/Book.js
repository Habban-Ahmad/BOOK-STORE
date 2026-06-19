const mongoose = require('mongoose');

const BookSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Book title is required']
    },
    author: {
        type: String,
        required: [true, 'Author name is required']
    },
    genre: {
        type: String
    },
    price: {
        type: Number,
        required: [true, 'Price is required']
    },
    publishedDate: {
        type: Date
    },
    inStock: {
        type: Boolean,
        default: true
    }
});

module.exports = mongoose.model('Book', BookSchema);