import React from 'react';
import {
  BrowserRouter as Router,
  Link,
  Route,
  Routes,
} from 'react-router-dom';
import {
  Button,
  Container,
  Nav,
  Navbar,
} from 'react-bootstrap';
import 'bootstrap/dist/css/bootstrap.min.css';
import './App.css';
import BookForm from './components/BookForm';
import BookList from './components/BookList';

function App() {
  return (
    <Router>
      <div className="app-shell">
        <Navbar expand="lg" className="store-navbar">
          <Container>
            <Navbar.Brand as={Link} to="/" className="store-brand">
              <span className="brand-mark" aria-hidden="true">S</span>
              Shelf &amp; Story
            </Navbar.Brand>
            <Navbar.Toggle aria-controls="store-navigation" />
            <Navbar.Collapse id="store-navigation">
              <Nav className="ms-auto align-items-lg-center gap-lg-3">
                <Nav.Link as={Link} to="/" className="nav-collection-link">
                  Collection
                </Nav.Link>
                <Button as={Link} to="/add" className="nav-add-button">
                  Add a book
                </Button>
              </Nav>
            </Navbar.Collapse>
          </Container>
        </Navbar>

        <main className="store-main">
          <Container>
            <Routes>
              <Route path="/" element={<BookList />} />
              <Route path="/add" element={<BookForm />} />
              <Route path="/edit/:id" element={<BookForm />} />
              <Route path="*" element={<BookList />} />
            </Routes>
          </Container>
        </main>

        <footer className="store-footer">
          <Container>
            <span>Made for readers, one page at a time.</span>
          </Container>
        </footer>
      </div>
    </Router>
  );
}

export default App;
