import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export class ForgotPasswordPage extends BasePage {
  protected readonly path = '/forgot-password';

  readonly emailInput: Locator;
  readonly submitButton: Locator;
  readonly emailError: Locator;
  readonly successMessage: Locator;
  readonly backToLoginLink: Locator;

  constructor(page: Page) {
    super(page);
    this.emailInput = page.getByTestId('email-input');
    this.submitButton = page.getByTestId('submit-button');
    this.emailError = page.getByTestId('email-error');
    this.successMessage = page.getByTestId('success-message');
    this.backToLoginLink = page.getByTestId('back-to-login-link');
  }

  async requestReset(email: string): Promise<void> {
    await this.emailInput.fill(email);
    await this.submitButton.click();
  }

  async goBackToLogin(): Promise<void> {
    await this.backToLoginLink.click();
  }
}
