import { Page, Locator } from '@playwright/test';

/** Page reached from the reset link in the email. Opened by URL, so no fixed path. */
export class ResetPasswordPage {
  readonly page: Page;
  readonly newPasswordInput: Locator;
  readonly confirmPasswordInput: Locator;
  readonly resetButton: Locator;
  readonly errorMessage: Locator;
  readonly successMessage: Locator;

  constructor(page: Page) {
    this.page = page;
    this.newPasswordInput = page.getByTestId('new-password-input');
    this.confirmPasswordInput = page.getByTestId('confirm-password-input');
    this.resetButton = page.getByTestId('reset-button');
    this.errorMessage = page.getByTestId('reset-error');
    this.successMessage = page.getByTestId('reset-success');
  }

  async open(resetLink: string): Promise<void> {
    await this.page.goto(resetLink);
  }

  async setNewPassword(password: string, confirm: string = password): Promise<void> {
    await this.newPasswordInput.fill(password);
    await this.confirmPasswordInput.fill(confirm);
    await this.resetButton.click();
  }
}
