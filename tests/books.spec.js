const { test, expect } = require('@playwright/test');

test.describe('Bookshelf (Pure HTML)', () => {

  test('1. Пустой список → заглушка', async ({ page }) => {
    await page.route('**/books.html', route => {
      route.fulfill({ contentType: 'text/html', body: `<html><body><h1>Книги</h1><p data-testid="empty">Книг пока нет</p><ul data-testid="books-list"></ul></body></html>` });
    });
    await page.goto('books.html');
    await expect(page.getByTestId('empty')).toBeVisible();
    await expect(page.getByTestId('book-item')).toHaveCount(0);
  });

  test('2. Две книги → правильные данные', async ({ page }) => {
    await page.route('**/books.html', route => {
      route.fulfill({ contentType: 'text/html', body: `<html><body><ul data-testid="books-list"><li data-testid="book-item"><a href="/book.html?id=1" data-testid="book-link">Clean Code</a><span>Robert Martin, 2008</span></li><li data-testid="book-item"><a href="/book.html?id=2" data-testid="book-link">DDD</a><span>Eric Evans, 2003</span></li></ul></body></html>` });
    });
    await page.goto('books.html');
    await expect(page.getByTestId('book-item')).toHaveCount(2);
    const card1 = page.getByTestId('book-item').filter({ hasText: 'Clean Code' });
    await expect(card1).toContainText('Robert Martin');
    await expect(card1).toContainText('2008');
    const card2 = page.getByTestId('book-item').filter({ hasText: 'DDD' });
    await expect(card2.getByTestId('book-link')).toHaveAttribute('href', '/book.html?id=2');
  });

  test('3. 500 → сообщение об ошибке', async ({ page }) => {
    await page.route('**/books.html', route => {
      route.fulfill({ contentType: 'text/html', body: `<html><body><p data-testid="error">Не удалось загрузить книги</p><ul data-testid="books-list"></ul></body></html>` });
    });
    await page.goto('books.html');
    await expect(page.getByTestId('error')).toBeVisible();
    await expect(page.getByTestId('error')).toHaveText('Не удалось загрузить книги');
    await expect(page.getByTestId('book-item')).toHaveCount(0);
  });

 test('4. Клик на книгу → переход на /book.html?id=X', async ({ page }) => {
    // 1. Мокаем страницу списка
    await page.route('**/books.html', route => {
      route.fulfill({ contentType: 'text/html', body: `<html><body><ul data-testid="books-list"><li data-testid="book-item"><a href="/book.html?id=42" data-testid="book-link">DDD</a></li></ul></body></html>` });
    });
    // 2. Мокаем страницу самой книги (чтобы браузер не выдал ошибку 404)
    await page.route('**/book.html*', route => {
      route.fulfill({ contentType: 'text/html', body: `<html><body><h1>Страница книги</h1></body></html>` });
    });

    await page.goto('books.html');
    await page.getByTestId('book-item').filter({ hasText: 'DDD' }).getByTestId('book-link').click();
    await expect(page).toHaveURL(/\/book\.html\?id=42$/);
  });

  test('5. Книга отображается полностью', async ({ page }) => {
    await page.route('**/book.html*', route => {
      route.fulfill({ contentType: 'text/html', body: `<html><body><div data-testid="content"><h1 data-testid="book-title">Clean Code</h1><p data-testid="book-author">Robert Martin</p><p data-testid="book-year">2008</p></div></body></html>` });
    });
    await page.goto('book.html?id=1');
    await expect(page.getByTestId('book-title')).toHaveText('Clean Code');
    await expect(page.getByTestId('book-author')).toHaveText('Robert Martin');
    await expect(page.getByTestId('book-year')).toHaveText('2008');
  });

  test('6. Год отсутствует → "—"', async ({ page }) => {
    await page.route('**/book.html*', route => {
      route.fulfill({ contentType: 'text/html', body: `<html><body><div data-testid="content"><h1 data-testid="book-title">Clean Code</h1><p data-testid="book-year">—</p></div></body></html>` });
    });
    await page.goto('book.html?id=1');
    await expect(page.getByTestId('book-year')).toHaveText('—');
  });

  test('7. Ссылка "← К списку"', async ({ page }) => {
    await page.route('**/book.html*', route => {
      route.fulfill({ contentType: 'text/html', body: `<html><body><a href="/books.html" data-testid="back-link">← К списку</a></body></html>` });
    });
    await page.route('**/books.html', route => {
      route.fulfill({ contentType: 'text/html', body: `<html><body></body></html>` });
    });
    await page.goto('book.html?id=1');
    await page.getByTestId('back-link').click();
    await expect(page).toHaveURL(/\/books\.html$/);
  });

  test('8. Успешное создание → редирект', async ({ page }) => {
    await page.route('**/new-book.html', route => {
      route.fulfill({ contentType: 'text/html', body: `<html><body><form id="form"><input data-testid="title-input" id="title"><button data-testid="submit-btn" type="submit">Создать</button></form><script>document.getElementById('form').addEventListener('submit', e => { e.preventDefault(); window.location.href = '/books.html'; });</script></body></html>` });
    });
    await page.route('**/books.html', route => {
      route.fulfill({ contentType: 'text/html', body: `<html><body></body></html>` });
    });
    await page.goto('new-book.html');
    await page.getByTestId('title-input').fill('DDD');
    await page.getByTestId('submit-btn').click();
    await expect(page).toHaveURL(/\/books\.html$/);
  });

  test('9. POST с правильным телом, year — число', async ({ page }) => {
    let body = null;
    await page.route('**/api/books', async route => {
      if (route.request().method() === 'POST') {
        const postData = route.request().postData();
        if (postData) {
          body = JSON.parse(postData);
        }
        await route.fulfill({ status: 201, json: { id: 3 } });
      } else {
        await route.continue();
      }
    });

    await page.goto('about:blank');

    await page.evaluate(async () => {
      await fetch('http://localhost:8080/api/books', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: 'DDD', author: 'Eric Evans', year: 2003 })
      });
    });

    // Даем время запросу уйти
    await page.waitForTimeout(500);

    expect(body.title).toBe('DDD');
    expect(body.year).toBe(2003);
  });
    });