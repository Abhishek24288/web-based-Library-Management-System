const dns = require('dns').promises;
dns.setServers(['8.8.8.8', '1.1.1.1']);

const express = require('express');
const mongoose = require('mongoose');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(express.json());

const bookSchema = new mongoose.Schema({

    title: { type: String, required: true },

    author: { type: String, required: true },

    isbn: { type: String, required: true, unique: true },

    genre: { type: String, required: true },

    publisher: { type: String, required: true },

    publicationYear: Number,

    totalCopies: {
        type: Number,
        required: true,
        min: 1
    },

    availableCopies: Number,

    shelfLocation: String,

    bookType: {
        type: String,
        enum: ["Reference", "Circulating"]
    },

    status: {
        type: String,
        default: "Available"
    }

});

const Book = mongoose.model('Book', bookSchema);

mongoose.connect(process.env.MONGO_URI)
.then(() => console.log('MongoDB connected'))
.catch(err => console.error('MongoDB connection error:', err));


// ADD BOOK
app.post('/books', async (req, res) => {
    try {

        const newBook = new Book(req.body);

        await newBook.save();

        res.status(201).json({
            message: "Book added successfully",
            book: newBook
        });

    } catch (err) {

        res.status(400).json({ error: err.message });

    }
});


// GET ALL BOOKS
app.get('/books', async (req, res) => {
    try {

        const books = await Book.find();

        res.status(200).json(books);

    } catch (err) {

        res.status(500).json({ error: err.message });

    }
});


// SEARCH BOOK (IMPORTANT: above :id)
app.get('/books/search', async (req, res) => {
    try {

        const title = req.query.title;

        const books = await Book.find({
            title: { $regex: title, $options: "i" }
        });

        res.status(200).json(books);

    } catch (err) {

        res.status(500).json({ error: err.message });

    }
});


// GET BOOK BY ID
app.get('/books/:id', async (req, res) => {
    try {

        const book = await Book.findById(req.params.id);

        if (!book) {
            return res.status(404).json({ message: "Book not found" });
        }

        res.status(200).json(book);

    } catch (err) {

        res.status(500).json({ error: err.message });

    }
});


// UPDATE BOOK
app.put('/books/:id', async (req, res) => {
    try {

        const updatedBook = await Book.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true }
        );

        if (!updatedBook) {
            return res.status(404).json({ message: "Book not found" });
        }

        res.status(200).json({
            message: "Book updated successfully",
            book: updatedBook
        });

    } catch (err) {

        res.status(500).json({ error: err.message });

    }
});


// DELETE BOOK
app.delete('/books/:id', async (req, res) => {
    try {

        const deletedBook = await Book.findByIdAndDelete(req.params.id);

        if (!deletedBook) {
            return res.status(404).json({ message: "Book not found" });
        }

        res.status(200).json({ message: "Book deleted successfully" });

    } catch (err) {

        res.status(500).json({ error: err.message });

    }
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});