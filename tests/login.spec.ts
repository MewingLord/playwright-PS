import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { DashboardPage } from '../pages/DashboardPage';
import { users, invalidLoginCases, urls } from '../test-data/testData';

test.describe('Login', () => {
  let loginPage: LoginPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    await loginPage.goto();
  });

  // Every customer logs in; an outage here blocks everyone.
  test.describe('Valid login', () => {
    test('L01 - valid email and password logs the user in @smoke', async ({ page }) => {
      await loginPage.login(users.valid.email, users.valid.password);

      const dashboard = new DashboardPage(page);
      await expect(page).toHaveURL(/\/dashboard$/);
      await expect(dashboard.heading).toBeVisible();
      await expect(dashboard.userEmail).toHaveText(users.valid.email);
    });

    test('L02 - email is not case-sensitive', async ({ page }) => {
      await loginPage.login(users.valid.email.toUpperCase(), users.valid.password);
      await expect(page).toHaveURL(/\/dashboard$/);
    });
  });

  // Catches regressions in validation and error handling (data-driven).
  test.describe('Negative login', () => {
    for (const tc of invalidLoginCases) {
      test(`${tc.id} - shows error for ${tc.title}`, async ({ page }) => {
        await loginPage.login(tc.email, tc.password);

        await expect(loginPage[tc.field]).toHaveText(tc.message);
        await expect(page).toHaveURL(/\/login$/);
      });
    }
  });

  // Catches regressions on every clickable element.
  test.describe('Page elements', () => {
    test('L10 - show/hide password toggles visibility', async () => {
      await loginPage.passwordInput.fill(users.valid.password);
      await expect(loginPage.passwordInput).toHaveAttribute('type', 'password');

      await loginPage.togglePasswordVisibility();
      await expect(loginPage.passwordInput).toHaveAttribute('type', 'text');

      await loginPage.togglePasswordVisibility();
      await expect(loginPage.passwordInput).toHaveAttribute('type', 'password');
    });

    test('L12 - "Forgot password?" opens the Forgot Password page @smoke', async ({ page }) => {
      await loginPage.goToForgotPassword();
      await expect(page).toHaveURL(/\/forgot-password$/);
    });

    test('L13 - WhatsApp button links to the support number in a new tab', async () => {
      // External app: verify the link only, do not open WhatsApp itself.
      await expect(loginPage.whatsappButton).toBeVisible();
      await expect(loginPage.whatsappButton).toHaveAttribute('href', urls.whatsapp);
      await expect(loginPage.whatsappButton).toHaveAttribute('target', '_blank');
    });

    test('L14 - language selector switches the page language', async () => {
      await expect(loginPage.heading).toHaveText('Log in');

      await loginPage.selectLanguage('ms');
      await expect(loginPage.heading).toHaveText('Log Masuk');

      await loginPage.selectLanguage('en');
      await expect(loginPage.heading).toHaveText('Log in');
    });

    test('L15 - PolicyStreet logo redirects to the landing page', async ({ page }) => {
      await loginPage.clickLogo();
      await expect(page).toHaveURL(/\/$/);
    });
  });

  // Partial: basic checks only; deeper security testing is manual or uses security tools.
  test.describe('Security (basic)', () => {
    test('L16 - password is masked by default', async () => {
      await expect(loginPage.passwordInput).toHaveAttribute('type', 'password');
    });

    test('L03/L04 - wrong password and unknown email show the same message (no account enumeration)', async () => {
      await loginPage.login(users.valid.email, 'Wrong@123');
      await expect(loginPage.loginError).toBeVisible();
      const wrongPasswordMsg = await loginPage.loginError.textContent();
      expect(wrongPasswordMsg).toBeTruthy();

      await loginPage.login(users.unregistered.email, users.unregistered.password);
      await expect(loginPage.loginError).toHaveText(wrongPasswordMsg ?? '');
    });

    test('L18 - credentials never appear in the URL', async ({ page }) => {
      await loginPage.login(users.valid.email, 'Wrong@123');
      await expect(loginPage.loginError).toBeVisible();
      expect(page.url()).not.toContain('Wrong');
      expect(page.url()).not.toContain('password');
    });
  });
});
