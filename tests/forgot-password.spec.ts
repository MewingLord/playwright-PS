import { test, expect } from '@playwright/test';
import { ForgotPasswordPage } from '../pages/ForgotPasswordPage';
import { MailboxClient } from '../utils/MailboxClient';
import { users, messages, invalidResetCases, urls } from '../test-data/testData';

test.describe('Forgot Password', () => {
  let forgotPage: ForgotPasswordPage;

  test.beforeEach(async ({ page }) => {
    forgotPage = new ForgotPasswordPage(page);
    await forgotPage.goto();
  });

  // Important recovery path to be able to log in.
  test.describe('Forgot Password requests', () => {
    test('F01 - registered email shows confirmation and a reset email is sent @smoke', async ({ request }) => {
      const mailbox = new MailboxClient(request);

      await forgotPage.requestReset(users.valid.email);

      await expect(forgotPage.successMessage).toHaveText(messages.resetSent);
      expect(await mailbox.getLatestResetLink(users.valid.email)).toContain('/reset-password?token=');
    });

    test('F04 - unregistered email shows the same message, and no email is sent', async ({ request }) => {
      const mailbox = new MailboxClient(request);

      await forgotPage.requestReset(users.unregistered.email);

      await expect(forgotPage.successMessage).toHaveText(messages.resetSent);
      expect(await mailbox.hasEmail(users.unregistered.email)).toBe(false);
    });

    for (const tc of invalidResetCases) {
      test(`${tc.id} - shows error for ${tc.title}`, async () => {
        await forgotPage.requestReset(tc.email);
        await expect(forgotPage.emailError).toHaveText(tc.message);
        await expect(forgotPage.successMessage).toBeHidden();
      });
    }
  });

  // Catches regressions on every clickable element.
  test.describe('Page elements', () => {
    test('F11 - "Back to Login" returns to the Login page', async ({ page }) => {
      await forgotPage.goBackToLogin();
      await expect(page).toHaveURL(/\/login$/);
    });

    test('F13 - WhatsApp, language and logo work on this page', async ({ page }) => {
      await expect(forgotPage.whatsappButton).toHaveAttribute('href', urls.whatsapp);

      await forgotPage.selectLanguage('ms');
      await expect(forgotPage.heading).toHaveText('Lupa Kata Laluan');

      await forgotPage.clickLogo();
      await expect(page).toHaveURL(/\/$/);
    });
  });
});
