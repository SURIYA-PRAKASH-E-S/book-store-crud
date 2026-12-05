import axios from 'axios';

const api = axios.create({
  baseURL: (process.env.REACT_APP_API_URL || 'http://localhost:5000').replace(/\/+$/, ''),
});

const pendingGetRequests = new Map();

function getOnce(path, params) {
  const key = `${path}:${JSON.stringify(params || {})}`;
  if (!pendingGetRequests.has(key)) {
    const request = api.get(path, { params })
      .then((response) => response.data)
      .finally(() => pendingGetRequests.delete(key));
    pendingGetRequests.set(key, request);
  }
  return pendingGetRequests.get(key);
}

export function getBooks() {
  return getOnce('/books');
}

export function getBook(id) {
  return getOnce(`/books/${encodeURIComponent(id)}`);
}

export function searchBooks(title) {
  return getOnce('/search', { title });
}

export function createBook(book) {
  return api.post('/books', book).then((response) => response.data);
}

export function updateBook(id, book) {
  return api.put(`/books/${encodeURIComponent(id)}`, book)
    .then((response) => response.data);
}

export function deleteBook(id) {
  return api.delete(`/books/${encodeURIComponent(id)}`)
    .then((response) => response.data);
}

export function getApiErrorMessage(error) {
  const responseData = error && error.response && error.response.data;
  if (responseData && responseData.message) {
    const details = responseData.errors
      ? Object.values(responseData.errors).join(' ')
      : '';
    return details ? `${responseData.message}: ${details}` : responseData.message;
  }

  if (error && error.message) {
    return error.message;
  }

  return 'The request could not be completed.';
}
