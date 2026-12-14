import { test, expect } from '@playwright/test';
import { ForgotPasswordPage } from '../pages/ForgotPasswordPage';
import { ResetPasswordPage } from '../pages/ResetPasswordPage';
import { LoginPage } from '../pages/LoginPage';
import { MailboxClient } from '../utils/MailboxClient';
import { messages, passwords } from '../test-data/testData';

/**
 * Reset link flows: important recovery path to be able to log in.
 * Each test creates its own user, so changing a password never affects other tests.
 */
test.describe('Reset link flows', () => {
  let mailbox: MailboxClient;
  let email: string;
  let resetLink: string;
  let resetPage: ResetPasswordPage;

  test.beforeEach(async ({ page, request }) => {
    mailbox = new MailboxClient(request);
    email = await mailbox.createUser(passwords.original);

    const forgotPage = new ForgotPasswordPage(page);
    await forgotPage.goto();
    await forgotPage.requestReset(email);
    await expect(forgotPage.successMessage).toBeVisible();

    resetLink = await mailbox.getLatestResetLink(email);
    resetPage = new ResetPasswordPage(page);
  });

  test('F02 - reset link lets the user set a new password and log in with it @smoke', async ({ page }) => {
    await resetPage.open(resetLink);
    await resetPage.setNewPassword(passwords.new);
    await expect(resetPage.successMessage).toHaveText(messages.passwordUpdated);

    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login(email, passwords.new);
    await expect(page).toHaveURL(/\/dashboard$/);
  });

  test('F03 - old password no longer works after reset', async ({ page }) => {
    await resetPage.open(resetLink);
    await resetPage.setNewPassword(passwords.new);
    await expect(resetPage.successMessage).toBeVisible();

    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login(email, passwords.original);
    await expect(loginPage.loginError).toHaveText(messages.invalidCredentials);
  });

  test('F07 - reset link cannot be used twice', async () => {
    await resetPage.open(resetLink);
    await resetPage.setNewPassword(passwords.new);
    await expect(resetPage.successMessage).toBeVisible();

    await resetPage.open(resetLink);
    await resetPage.setNewPassword('Another@789');
    await expect(resetPage.errorMessage).toHaveText(messages.linkUsed);
  });

  test('F08 - expired reset link is rejected', async () => {
    await mailbox.expireLink(resetLink);

    await resetPage.open(resetLink);
    await resetPage.setNewPassword(passwords.new);
    await expect(resetPage.errorMessage).toHaveText(messages.linkExpired);
  });

  test('F09 - new password that breaks the password rules is rejected', async () => {
    await resetPage.open(resetLink);
    await resetPage.setNewPassword(passwords.weak);
    await expect(resetPage.errorMessage).toHaveText(messages.weakPassword);
  });

  test('F09b - new password and confirmation must match', async () => {
    await resetPage.open(resetLink);
    await resetPage.setNewPassword(passwords.new, 'Different@999');
    await expect(resetPage.errorMessage).toHaveText(messages.passwordMismatch);
  });
});
