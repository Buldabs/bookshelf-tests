const express = require('express');
const path = require('path');

const app = express();
const PORT = 8080;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const books = [
  { id: 1, title: 'Clean Code',                 author: 'Robert Martin', year: 2008 },
  { id: 2, title: 'The Pragmatic Programmer',   author: 'Hunt & Thomas', year: 1999 },
];

const users = [{ id: 1, email: 'student@test.com', password: 'secret', name: 'Student' }];

app.post('/api/login', (req, res) => {
  const { email, password } = req.body;
  const user = users.find((u) => u.email === email && u.password === password);
  if (!user) return res.status(401).json({ error: 'Invalid credentials' });
  res.json({ token: 'fake-jwt-' + user.id, user: { id: user.id, name: user.name } });
});

app.get('/api/books', (req, res) => res.json(books));

app.get('/api/books/:id', (req, res) => {
  const book = books.find((b) => b.id === Number(req.params.id));
  if (!book) return res.status(404).json({ error: 'Not found' });
  res.json(book);
});

app.post('/api/books', (req, res) => {
  const { title, author, year } = req.body;
  if (!title || !author) return res.status(400).json({ error: 'title and author required' });
  const book = { id: books.length + 1, title, author, year: year ?? null };
  books.push(book);
  res.status(201).json(book);
});

app.listen(PORT, () => console.log(`BookShelf: http://localhost:${PORT}`));