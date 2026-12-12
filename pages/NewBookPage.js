class NewBookPage {
  constructor(page) {
    this.page = page;
    this.title = page.getByTestId('title-input');
    this.author = page.getByTestId('author-input');
    this.year = page.getByTestId('year-input');
    this.submit = page.getByTestId('submit-btn');
    this.error = page.getByTestId('error');
  }

  async goto() {
    await this.page.goto('new-book.html');
  }

  async fill({ title, author, year }) {
    if (title) await this.title.fill(title);
    if (author) await this.author.fill(author);
    if (year) await this.year.fill(String(year));
  }

  async submitForm() {
    await this.submit.click();
  }
}

module.exports = { NewBookPage };