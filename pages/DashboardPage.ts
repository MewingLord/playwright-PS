import { Page, Locator } from '@playwright/test';

export class DashboardPage {
  readonly page: Page;
  readonly heading: Locator;
  readonly userEmail: Locator;

  constructor(page: Page) {
    this.page = page;
    this.heading = page.getByTestId('dashboard-heading');
    this.userEmail = page.getByTestId('user-email');
  }
}
