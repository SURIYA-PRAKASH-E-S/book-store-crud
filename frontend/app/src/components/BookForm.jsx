import React, { useEffect, useState } from 'react';
import {
  Alert,
  Button,
  Card,
  Col,
  Form,
  Row,
  Spinner,
} from 'react-bootstrap';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  createBook,
  getApiErrorMessage,
  getBook,
  updateBook,
} from '../api/books';

const currentYear = new Date().getFullYear();

const emptyBook = {
  title: '',
  author: '',
  genre: '',
  price: '',
  description: '',
  publishedYear: '',
};

function validateBook(book) {
  const errors = {};

  ['title', 'author', 'genre', 'description'].forEach((field) => {
    if (!book[field].trim()) {
      errors[field] = `${field[0].toUpperCase()}${field.slice(1)} is required.`;
    }
  });

  const price = Number(book.price);
  if (book.price === '' || !Number.isFinite(price) || price < 0) {
    errors.price = 'Enter a valid price of zero or greater.';
  }

  const year = Number(book.publishedYear);
  if (
    book.publishedYear === ''
    || !Number.isInteger(year)
    || year < 1000
    || year > currentYear
  ) {
    errors.publishedYear = `Enter a whole year between 1000 and ${currentYear}.`;
  }

  return errors;
}

function BookForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditing = Boolean(id);
  const [book, setBook] = useState(emptyBook);
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState('');
  const [loadFailed, setLoadFailed] = useState(false);
  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!id) {
      setBook(emptyBook);
      setFieldErrors({});
      setLoadFailed(false);
      setError('');
      setLoading(false);
      return undefined;
    }

    let active = true;
    setLoading(true);
    setFieldErrors({});
    setLoadFailed(false);
    setError('');

    getBook(id)
      .then((savedBook) => {
        if (active) {
          setBook({
            title: savedBook.title || '',
            author: savedBook.author || '',
            genre: savedBook.genre || '',
            price: String(savedBook.price ?? ''),
            description: savedBook.description || '',
            publishedYear: String(savedBook.publishedYear ?? ''),
          });
        }
      })
      .catch((requestError) => {
        if (active) {
          setLoadFailed(true);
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
  }, [id]);

  function handleChange(event) {
    const { name, value } = event.target;
    setBook((previousBook) => ({ ...previousBook, [name]: value }));
    setFieldErrors((previousErrors) => ({ ...previousErrors, [name]: '' }));
    setError('');
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const validationErrors = validateBook(book);
    setFieldErrors(validationErrors);
    setError('');

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    const payload = {
      title: book.title.trim(),
      author: book.author.trim(),
      genre: book.genre.trim(),
      price: Number(book.price),
      description: book.description.trim(),
      publishedYear: Number(book.publishedYear),
    };

    setSaving(true);
    try {
      if (isEditing) {
        await updateBook(id, payload);
      } else {
        await createBook(payload);
      }

      navigate('/', {
        state: {
          notice: {
            variant: 'success',
            message: `"${payload.title}" ${isEditing ? 'updated' : 'added'} successfully.`,
          },
        },
      });
    } catch (requestError) {
      const responseData = requestError.response && requestError.response.data;
      if (responseData && responseData.errors) {
        setFieldErrors(responseData.errors);
      }
      setError(getApiErrorMessage(requestError));
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="form-page">
      <Link to="/" className="back-link">
        <span aria-hidden="true">&larr;</span> Back to collection
      </Link>
      <div className="form-heading">
        <p className="eyebrow">{isEditing ? 'UPDATE YOUR CATALOG' : 'GROW YOUR COLLECTION'}</p>
        <h1>{isEditing ? 'Edit book details' : 'Add a new book'}</h1>
        <p>Share the details readers need to discover this title.</p>
      </div>

      {loading ? (
        <div className="loading-panel" role="status">
          <Spinner animation="border" size="sm" />
          <span>Loading book details...</span>
        </div>
      ) : loadFailed ? (
        <div className="book-load-error">
          <Alert variant="danger" role="alert">{error}</Alert>
          <Button as={Link} to="/" variant="outline-light">
            Back to collection
          </Button>
        </div>
      ) : (
        <Card className="book-form-card">
          <Card.Body>
            {error && <Alert variant="danger" role="alert">{error}</Alert>}
            <Form noValidate onSubmit={handleSubmit}>
              <Row className="g-3">
                <Col md={6}>
                  <Form.Group controlId="bookTitle">
                    <Form.Label>Title <span className="required-mark">*</span></Form.Label>
                    <Form.Control
                      name="title"
                      value={book.title}
                      onChange={handleChange}
                      isInvalid={Boolean(fieldErrors.title)}
                      maxLength={160}
                      required
                    />
                    <Form.Control.Feedback type="invalid">
                      {fieldErrors.title}
                    </Form.Control.Feedback>
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group controlId="bookAuthor">
                    <Form.Label>Author <span className="required-mark">*</span></Form.Label>
                    <Form.Control
                      name="author"
                      value={book.author}
                      onChange={handleChange}
                      isInvalid={Boolean(fieldErrors.author)}
                      maxLength={120}
                      required
                    />
                    <Form.Control.Feedback type="invalid">
                      {fieldErrors.author}
                    </Form.Control.Feedback>
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group controlId="bookGenre">
                    <Form.Label>Genre <span className="required-mark">*</span></Form.Label>
                    <Form.Control
                      name="genre"
                      value={book.genre}
                      onChange={handleChange}
                      isInvalid={Boolean(fieldErrors.genre)}
                      maxLength={80}
                      required
                    />
                    <Form.Control.Feedback type="invalid">
                      {fieldErrors.genre}
                    </Form.Control.Feedback>
                  </Form.Group>
                </Col>
                <Col md={3}>
                  <Form.Group controlId="bookPrice">
                    <Form.Label>Price <span className="required-mark">*</span></Form.Label>
                    <Form.Control
                      name="price"
                      type="number"
                      value={book.price}
                      onChange={handleChange}
                      isInvalid={Boolean(fieldErrors.price)}
                      min="0"
                      step="any"
                      required
                    />
                    <Form.Control.Feedback type="invalid">
                      {fieldErrors.price}
                    </Form.Control.Feedback>
                  </Form.Group>
                </Col>
                <Col md={3}>
                  <Form.Group controlId="bookPublishedYear">
                    <Form.Label>Published year <span className="required-mark">*</span></Form.Label>
                    <Form.Control
                      name="publishedYear"
                      type="number"
                      value={book.publishedYear}
                      onChange={handleChange}
                      isInvalid={Boolean(fieldErrors.publishedYear)}
                      min="1000"
                      max={currentYear}
                      step="1"
                      required
                    />
                    <Form.Control.Feedback type="invalid">
                      {fieldErrors.publishedYear}
                    </Form.Control.Feedback>
                  </Form.Group>
                </Col>
                <Col xs={12}>
                  <Form.Group controlId="bookDescription">
                    <Form.Label>Description <span className="required-mark">*</span></Form.Label>
                    <Form.Control
                      as="textarea"
                      rows={5}
                      name="description"
                      value={book.description}
                      onChange={handleChange}
                      isInvalid={Boolean(fieldErrors.description)}
                      maxLength={2000}
                      required
                    />
                    <Form.Control.Feedback type="invalid">
                      {fieldErrors.description}
                    </Form.Control.Feedback>
                  </Form.Group>
                </Col>
              </Row>
              <div className="form-actions">
                <Button
                  type="submit"
                  className="primary-action"
                  disabled={saving}
                >
                  {saving ? (
                    <>
                      <Spinner animation="border" size="sm" className="me-2" />
                      Saving...
                    </>
                  ) : isEditing ? 'Save changes' : 'Add book'}
                </Button>
                <Button
                  as={Link}
                  to="/"
                  variant="link"
                  className="cancel-action"
                  disabled={saving}
                >
                  Cancel
                </Button>
              </div>
            </Form>
          </Card.Body>
        </Card>
      )}
    </section>
  );
}

export default BookForm;
