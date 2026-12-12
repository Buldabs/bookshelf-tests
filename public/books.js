(async function load() {
  const loading = document.getElementById('loading');
  const error = document.getElementById('error');
  const empty = document.getElementById('empty');
  const list = document.getElementById('list');

  try {
    const r = await fetch('/api/books');
    if (!r.ok) throw new Error('http ' + r.status);
    const books = await r.json();

    loading.hidden = true;
    if (books.length === 0) { empty.hidden = false; return; }

    for (const b of books) {
      const li = document.createElement('li');
      li.dataset.testid = 'book-item';

      const a = document.createElement('a');
      a.href = `/book.html?id=${b.id}`;
      a.dataset.testid = 'book-link';
      a.textContent = b.title;

      const meta = document.createElement('span');
      meta.dataset.testid = 'book-meta';
      meta.textContent = ` — ${b.author}, ${b.year ?? '—'}`;

      li.append(a, meta);
      list.appendChild(li);
    }
  } catch {
    loading.hidden = true;
    error.textContent = 'Не удалось загрузить книги';
    error.hidden = false;
  }
})();