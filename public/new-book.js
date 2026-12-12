document.getElementById('new-book-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const error = document.getElementById('error');
  error.hidden = true;

  try {
    const r = await fetch('/api/books', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: document.getElementById('title').value.trim(),
        author: document.getElementById('author').value.trim(),
        year: document.getElementById('year').value
          ? Number(document.getElementById('year').value)
          : null,
      }),
    });
    if (!r.ok) {
      const data = await r.json().catch(() => ({}));
      error.textContent = data.error || 'Ошибка сохранения';
      error.hidden = false;
      return;
    }
    window.location.href = '/books.html';
  } catch {
    error.textContent = 'Ошибка сети';
    error.hidden = false;
  }
});