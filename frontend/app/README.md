# Book Store Frontend

The React frontend provides a responsive, dark-themed interface for managing the book collection through the Express API.

## Features

- Browse book cards with title, author, genre, price, description, and published year.
- Search books by title.
- View full book details, add books, edit existing books, and confirm before deleting.
- Show loading states, validation feedback, and success or error messages.

## Tech

React 19, React Router, Axios, Bootstrap 5, and React-Bootstrap.

## Setup

Start the backend first, then run these commands from `frontend/app`:

```bash
npm install
npm start
```

The app runs at `http://localhost:3000` and uses `http://localhost:5000` for the API by default. To use a different API URL, set `REACT_APP_API_URL` in a local environment file before starting the app.

## Routes

- `/` — Browse and search the collection.
- `/add` — Add a book.
- `/edit/:id` — Edit a book.

## Scripts

```bash
npm test -- --watchAll=false
npm run build
```
