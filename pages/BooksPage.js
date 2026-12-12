class BooksPage {
  constructor(page) {
    this.page = page;
    this.list = page.getByTestId('books-list');
    this.items = page.getByTestId('book-item');
    this.loading = page.getByTestId('loading');
    this.error = page.getByTestId('error');
    this.empty = page.getByTestId('empty');
    this.addLink = page.getByTestId('add-book-link');
  }

  async goto() {
    await this.page.goto('books.html');
  }

  itemByTitle(title) {
    return this.items.filter({ hasText: title });
  }

  async openBook(title) {
    await this.itemByTitle(title).getByTestId('book-link').click();
  }

  async goToNewBook() {
    await this.addLink.click();
  }
}

module.exports = { BooksPage };