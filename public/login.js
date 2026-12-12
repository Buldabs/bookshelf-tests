document.getElementById('login-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const errEl = document.getElementById('error');
  errEl.hidden = true;

  try {
    const r = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: document.getElementById('email').value,
        password: document.getElementById('password').value,
      }),
    });
    if (!r.ok) {
      errEl.textContent = 'Неверный email или пароль';
      errEl.hidden = false;
      return;
    }
    const data = await r.json();
    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data.user));
    window.location.href = '/books.html';
  } catch {
    errEl.textContent = 'Ошибка сети';
    errEl.hidden = false;
  }
});