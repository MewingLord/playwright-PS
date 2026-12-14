import { defineConfig, devices } from '@playwright/test';

/**
 * BASE_URL defaults to the local mock app. Point it at a real environment with:
 *   BASE_URL=https://staging.example.com npx playwright test
 * When BASE_URL is set, the local mock server is not started.
 */
const BASE_URL = process.env.BASE_URL ?? 'http://localhost:3000';
const useMock = !process.env.BASE_URL;

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : undefined,
  reporter: [['list'], ['html', { open: 'never' }]],

  use: {
    baseURL: BASE_URL,
    testIdAttribute: 'data-testid',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },

  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    // Enable for cross-browser runs (install with: npx playwright install firefox webkit)
    // { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    // { name: 'webkit', use: { ...devices['Desktop Safari'] } },
    // { name: 'mobile-chrome', use: { ...devices['Pixel 7'] } },
  ],

  webServer: useMock
    ? {
        command: 'node mock-app/server.js',
        url: 'http://localhost:3000',
        reuseExistingServer: !process.env.CI,
        timeout: 15_000,
      }
    : undefined,
});
