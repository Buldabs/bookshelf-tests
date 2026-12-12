(async () => {
  const id = new URLSearchParams(location.search).get('id');
  const loading = document.getElementById('loading');
  const error = document.getElementById('error');
  const content = document.getElementById('content');

  try {
    const r = await fetch(`/api/books/${id}`);
    if (!r.ok) throw new Error();
    const b = await r.json();

    document.querySelector('[data-testid="book-title"]').textContent = b.title;
    document.querySelector('[data-testid="book-author"]').textContent = b.author;
    document.querySelector('[data-testid="book-year"]').textContent = b.year ?? '—';

    loading.hidden = true;
    content.hidden = false;
  } catch {
    loading.hidden = true;
    error.textContent = 'Книга не найдена';
    error.hidden = false;
  }
})();