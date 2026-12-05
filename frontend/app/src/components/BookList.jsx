import React, { useEffect, useState } from 'react';
import {
  Alert,
  Badge,
  Button,
  Card,
  Col,
  Form,
  Modal,
  Row,
  Spinner,
} from 'react-bootstrap';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  deleteBook,
  getApiErrorMessage,
  getBooks,
  searchBooks,
} from '../api/books';

function formatPrice(price) {
  if (price === undefined || price === null || price === '') {
    return 'Price not set';
  }

  const amount = Number(price);
  return Number.isFinite(amount) ? `₹${amount.toFixed(2)}` : 'Price not set';
}

function BookList() {
  const [books, setBooks] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeSearch, setActiveSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState(null);
  const [selectedBook, setSelectedBook] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(null);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    getBooks()
      .then((result) => {
        if (active) {
          setBooks(result);
        }
      })
      .catch((requestError) => {
        if (active) {
          setError(getApiErrorMessage(requestError));
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (location.state && location.state.notice) {
      setNotice(location.state.notice);
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [location.pathname, location.state, navigate]);

  async function loadSearchResults(query) {
    setLoading(true);
    setError('');

    try {
      const results = query ? await searchBooks(query) : await getBooks();
      setBooks(results);
      setActiveSearch(query);
    } catch (requestError) {
      setError(getApiErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }

  function handleSearch(event) {
    event.preventDefault();
    loadSearchResults(searchTerm.trim());
  }

  function clearSearch() {
    setSearchTerm('');
    loadSearchResults('');
  }

  async function handleDelete() {
    if (!pendingDelete || deleting) {
      return;
    }

    setDeleting(true);
    setError('');
    try {
      await deleteBook(pendingDelete._id);
      setBooks((currentBooks) => currentBooks.filter(
        (book) => book._id !== pendingDelete._id,
      ));
      setNotice({
        variant: 'success',
        message: `"${pendingDelete.title}" was removed from your collection.`,
      });
      setPendingDelete(null);
    } catch (requestError) {
      setError(getApiErrorMessage(requestError));
      setPendingDelete(null);
    } finally {
      setDeleting(false);
    }
  }

  async function handleRetry() {
    setLoading(true);
    setError('');
    const query = searchTerm.trim();
    try {
      const results = query
        ? await searchBooks(query)
        : await getBooks();
      setBooks(results);
    } catch (requestError) {
      setError(getApiErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="collection-page">
      <div className="collection-hero">
        <div className="hero-copy">
          <p className="eyebrow">YOUR NEXT CHAPTER STARTS HERE</p>
          <h1>A good book<br className="desktop-break" /> changes everything.</h1>
          <p className="hero-description">
            Browse the collection, find a new favorite, and keep the stories
            you love close.
          </p>
        </div>
        <div className="hero-decoration" aria-hidden="true">
          <span className="hero-orbit orbit-one" />
          <span className="hero-orbit orbit-two" />
          <span className="hero-book-mark">S</span>
        </div>
      </div>

      {notice && (
        <Alert
          variant={notice.variant}
          dismissible
          onClose={() => setNotice(null)}
          role="status"
          className="store-alert"
        >
          {notice.message}
        </Alert>
      )}
      {error && (
        <Alert
          variant="danger"
          dismissible
          onClose={() => setError('')}
          role="alert"
          className="store-alert"
        >
          <div className="d-flex flex-wrap align-items-center justify-content-between gap-2">
            <span>{error}</span>
            <Button variant="outline-danger" size="sm" onClick={handleRetry}>
              Try again
            </Button>
          </div>
        </Alert>
      )}

      <div className="collection-toolbar">
        <div>
          <p className="eyebrow mb-2">THE BOOKSHELF</p>
          <h2>Explore the collection</h2>
          <p className="collection-subtitle">
            {activeSearch
              ? `Search results for “${activeSearch}”`
              : 'Thoughtfully collected, ready to be read.'}
          </p>
        </div>
        <Form className="search-form" role="search" onSubmit={handleSearch}>
          <Form.Label htmlFor="book-search" className="visually-hidden">
            Search books by title
          </Form.Label>
          <Form.Control
            id="book-search"
            type="search"
            placeholder="Search by title..."
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />
          <Button type="submit" className="primary-action" disabled={loading}>
            Search
          </Button>
        </Form>
      </div>

      {loading ? (
        <div className="loading-panel" role="status">
          <Spinner animation="border" />
          <span>Finding your books...</span>
        </div>
      ) : books.length === 0 ? (
        <div className="empty-state">
          <span className="empty-icon" aria-hidden="true">✦</span>
          <h3>{activeSearch ? 'No matching books yet' : 'Your bookshelf is waiting'}</h3>
          <p>
            {activeSearch
              ? 'Try another title or clear your search to see every book.'
              : 'Add the first title to start building your collection.'}
          </p>
          {activeSearch ? (
            <Button
              variant="outline-light"
              onClick={clearSearch}
            >
              Clear search
            </Button>
          ) : (
            <Button as={Link} to="/add" className="primary-action">
              Add your first book
            </Button>
          )}
        </div>
      ) : (
        <>
          <div className="collection-count">
            <span>{books.length} {books.length === 1 ? 'book' : 'books'}</span>
            {activeSearch && (
              <Button
                variant="link"
                className="clear-search"
                onClick={clearSearch}
              >
                Clear search
              </Button>
            )}
          </div>
          <Row className="g-4 book-grid">
            {books.map((book) => (
              <Col key={book._id} xs={12} sm={6} xl={4}>
                <Card className="book-card h-100">
                  <Card.Body>
                    <div className="book-card-meta">
                      <Badge className="genre-badge">
                        {book.genre || 'Genre not set'}
                      </Badge>
                      <span className="book-year">{book.publishedYear}</span>
                    </div>
                    <h3 className="book-title">{book.title}</h3>
                    <p className="book-author">by {book.author}</p>
                    <p className="book-description">{book.description}</p>
                    <div className="book-card-footer">
                      <span className="book-price">{formatPrice(book.price)}</span>
                      <div className="book-actions">
                        <Button
                          variant="outline-light"
                          size="sm"
                          onClick={() => setSelectedBook(book)}
                          aria-label={`View ${book.title}`}
                        >
                          View
                        </Button>
                        <Button
                          as={Link}
                          to={`/edit/${book._id}`}
                          variant="outline-light"
                          size="sm"
                          aria-label={`Edit ${book.title}`}
                        >
                          Edit
                        </Button>
                        <Button
                          variant="outline-danger"
                          size="sm"
                          onClick={() => setPendingDelete(book)}
                          aria-label={`Delete ${book.title}`}
                        >
                          Delete
                        </Button>
                      </div>
                    </div>
                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>
        </>
      )}

      <Modal
        show={Boolean(selectedBook)}
        onHide={() => setSelectedBook(null)}
        centered
        contentClassName="store-modal"
      >
        {selectedBook && (
          <>
            <Modal.Header closeButton closeVariant="white">
              <Modal.Title>{selectedBook.title}</Modal.Title>
            </Modal.Header>
            <Modal.Body>
              <div className="modal-book-meta">
                <Badge className="genre-badge">
                  {selectedBook.genre || 'Genre not set'}
                </Badge>
                <span>{selectedBook.publishedYear}</span>
              </div>
              <p className="modal-author">by {selectedBook.author}</p>
              <p className="modal-description">{selectedBook.description}</p>
              <p className="modal-price">{formatPrice(selectedBook.price)}</p>
            </Modal.Body>
            <Modal.Footer>
              <Button
                variant="outline-light"
                onClick={() => setSelectedBook(null)}
              >
                Close
              </Button>
              <Button
                as={Link}
                to={`/edit/${selectedBook._id}`}
                className="primary-action"
                onClick={() => setSelectedBook(null)}
              >
                Edit book
              </Button>
            </Modal.Footer>
          </>
        )}
      </Modal>

      <Modal
        show={Boolean(pendingDelete)}
        onHide={() => {
          if (!deleting) {
            setPendingDelete(null);
          }
        }}
        centered
        contentClassName="store-modal"
      >
        <Modal.Header closeButton closeVariant="white">
          <Modal.Title>Remove this book?</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {pendingDelete && (
            <p>
              Are you sure you want to remove <strong>{pendingDelete.title}</strong>
              {' '}from your collection? This action cannot be undone.
            </p>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button
            variant="outline-light"
            onClick={() => setPendingDelete(null)}
            disabled={deleting}
          >
            Keep book
          </Button>
          <Button
            variant="danger"
            onClick={handleDelete}
            disabled={deleting}
          >
            {deleting ? (
              <>
                <Spinner animation="border" size="sm" className="me-2" />
                Removing...
              </>
            ) : 'Remove book'}
          </Button>
        </Modal.Footer>
      </Modal>
    </section>
  );
}

export default BookList;
