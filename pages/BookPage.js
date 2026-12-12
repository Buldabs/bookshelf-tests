class BookPage {
  constructor(page) {
    this.page = page;
    this.title = page.getByTestId('book-title');
    this.author = page.getByTestId('book-author');
    this.year = page.getByTestId('book-year');
    this.loading = page.getByTestId('loading');
    this.error = page.getByTestId('error');
    this.content = page.getByTestId('content');
    this.backLink = page.getByTestId('back-link');
  }

  async goto(id) {
    await this.page.goto(`book.html?id=${id}`);
  }
}

module.exports = { BookPage };