import { Page, Locator } from '@playwright/test';

/** Elements and actions shared by every page (header, language, WhatsApp). */
export abstract class BasePage {
  readonly page: Page;
  readonly logo: Locator;
  readonly languageSelect: Locator;
  readonly whatsappButton: Locator;
  readonly heading: Locator;

  protected abstract readonly path: string;

  constructor(page: Page) {
    this.page = page;
    this.logo = page.getByTestId('logo');
    this.languageSelect = page.getByTestId('language-select');
    this.whatsappButton = page.getByTestId('whatsapp-button');
    this.heading = page.getByRole('heading', { level: 1 });
  }

  async goto(): Promise<void> {
    await this.page.goto(this.path);
  }

  async selectLanguage(lang: 'en' | 'ms'): Promise<void> {
    await this.languageSelect.selectOption(lang);
  }

  async clickLogo(): Promise<void> {
    await this.logo.click();
  }
}
