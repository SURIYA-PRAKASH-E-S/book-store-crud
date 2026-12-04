const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const dotenv = require("dotenv");

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const currentYear = new Date().getFullYear();
const bookFields = [
  "title",
  "author",
  "genre",
  "price",
  "description",
  "publishedYear",
];

const bookSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, "Title is required"],
    trim: true,
    maxlength: [160, "Title cannot exceed 160 characters"],
  },
  author: {
    type: String,
    required: [true, "Author is required"],
    trim: true,
    maxlength: [120, "Author cannot exceed 120 characters"],
  },
  genre: {
    type: String,
    required: [true, "Genre is required"],
    trim: true,
    maxlength: [80, "Genre cannot exceed 80 characters"],
  },
  price: {
    type: Number,
    required: [true, "Price is required"],
    min: [0, "Price must be zero or greater"],
    validate: {
      validator: Number.isFinite,
      message: "Price must be a valid number",
    },
  },
  description: {
    type: String,
    required: [true, "Description is required"],
    trim: true,
    maxlength: [2000, "Description cannot exceed 2000 characters"],
  },
  publishedYear: {
    type: Number,
    required: [true, "Published year is required"],
    min: [1000, "Published year must be 1000 or later"],
    max: [currentYear, `Published year cannot be later than ${currentYear}`],
    validate: {
      validator: Number.isInteger,
      message: "Published year must be a whole number",
    },
  },
});

const Book = mongoose.model("Book", bookSchema);

app.use(cors());
app.use(express.json({ limit: "1mb" }));

function createRequestError(statusCode, message) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

function assertBookPayload(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw createRequestError(400, "Request body must be a JSON object");
  }
}

function isValidBookId(id) {
  return mongoose.isObjectIdOrHexString(id);
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

app.post("/books", async (req, res) => {
  assertBookPayload(req.body);
  const book = await new Book(req.body).save();
  res.status(201).json(book);
});

app.get("/books", async (req, res) => {
  const books = await Book.find();
  res.status(200).json(books);
});

app.get("/books/:id", async (req, res) => {
  if (!isValidBookId(req.params.id)) {
    return res.status(400).json({ message: "Invalid book ID" });
  }

  const book = await Book.findById(req.params.id);
  if (!book) {
    return res.status(404).json({ message: "Book not found" });
  }

  res.status(200).json(book);
});

app.put("/books/:id", async (req, res) => {
  if (!isValidBookId(req.params.id)) {
    return res.status(400).json({ message: "Invalid book ID" });
  }
  assertBookPayload(req.body);

  const book = await Book.findById(req.params.id);
  if (!book) {
    return res.status(404).json({ message: "Book not found" });
  }

  for (const field of bookFields) {
    if (Object.prototype.hasOwnProperty.call(req.body, field)) {
      book.set(field, req.body[field]);
    }
  }

  await book.save();
  res.status(200).json(book);
});

app.delete("/books/:id", async (req, res) => {
  if (!isValidBookId(req.params.id)) {
    return res.status(400).json({ message: "Invalid book ID" });
  }

  const book = await Book.findByIdAndDelete(req.params.id);
  if (!book) {
    return res.status(404).json({ message: "Book not found" });
  }

  res.status(200).json({ message: "Book deleted successfully" });
});

app.get("/search", async (req, res) => {
  const { title } = req.query;
  if (typeof title !== "string" || !title.trim()) {
    return res.status(400).json({ message: "A title query is required" });
  }

  const books = await Book.find({
    title: { $regex: escapeRegex(title.trim()), $options: "i" },
  });
  res.status(200).json(books);
});

app.use((error, req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }

  if (error.statusCode) {
    return res.status(error.statusCode).json({ message: error.message });
  }

  if (error instanceof SyntaxError && error.status === 400 && "body" in error) {
    return res.status(400).json({ message: "Request body contains invalid JSON" });
  }

  if (error instanceof mongoose.Error.ValidationError) {
    const errors = Object.fromEntries(
      Object.entries(error.errors).map(([field, validationError]) => [
        field,
        validationError.message,
      ]),
    );
    return res.status(400).json({ message: "Validation failed", errors });
  }

  if (error instanceof mongoose.Error.CastError) {
    return res.status(400).json({ message: "Invalid book data" });
  }

  if (error.code === 11000) {
    return res.status(409).json({ message: "A book with this data already exists" });
  }

  console.error("Request failed:", error);
  return res.status(500).json({ message: "An unexpected server error occurred" });
});

async function startServer() {
  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI must be set in the backend environment");
  }

  await mongoose.connect(process.env.MONGO_URI);
  console.log("Connected to MongoDB");
  app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
  });
}

if (require.main === module) {
  startServer().catch((error) => {
    console.error("Failed to start the server:", error.message);
    process.exitCode = 1;
  });
}

module.exports = { app, Book, startServer };
