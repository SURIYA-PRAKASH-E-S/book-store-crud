# Book Store Backend

An Express REST API that stores and manages books in MongoDB using Mongoose.

## Setup

From the `backend` directory, install dependencies:

```bash
npm install
```

Create a `backend/.env` file with your MongoDB connection string and optional port:

```env
MONGO_URI=<your MongoDB connection URI>
PORT=5000
```

Keep `.env` private; it is excluded by `.gitignore`.

Start the API:

```bash
npm run dev
```

Use `npm start` to start without the development watcher. The API listens on port `5000` unless `PORT` is set.

## Book fields

All fields are required: `title`, `author`, `genre`, `description`, `price`, and `publishedYear`. Price must be a number greater than or equal to zero. Published year must be a whole number from 1000 through the current year.

## API routes

| Method | Route | Description |
| --- | --- | --- |
| `GET` | `/books` | Get all books |
| `GET` | `/books/:id` | Get a book by ID |
| `POST` | `/books` | Create a book |
| `PUT` | `/books/:id` | Update a book |
| `DELETE` | `/books/:id` | Delete a book |
| `GET` | `/search?title=<query>` | Search titles (case-insensitive) |

Invalid IDs and invalid book data return `400`; missing books return `404`. Validation errors include a `message` and field-specific `errors`.

## Test

```bash
npm test
```
