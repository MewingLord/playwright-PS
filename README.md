# Q2 – Login & Forgot Password Automation (Playwright + TypeScript)

Automated UI tests for the **Login** and **Forgot Password** flows, built with
[Playwright](https://playwright.dev) and TypeScript, using the **Page Object Model (POM)**.

The tests run against a small **local mock app** (`mock-app/`) that copies the two screens,
so the suite runs on any machine without touching a real environment.
Point `BASE_URL` at a staging site to run the same tests there.

---

## Prerequisites

| Tool | Version | Check | Get it |
|---|---|---|---|
| Node.js | 18 or newer | `node -v` | https://nodejs.org (LTS) |
| npm | 9 or newer | `npm -v` | comes with Node.js |

You **don't** need Playwright installed beforehand. Step 1 installs Playwright for this
project (from `package.json`), and step 2 downloads the browser it drives.

## Setup

```bash
# 0. Go to the project folder
cd q2-playwright

# 1. Install Playwright and the other dependencies (into ./node_modules)
npm install

# 2. Download the Chromium browser Playwright uses (one-time, ~150 MB)
npx playwright install chromium
#    Linux only, if browser libraries are missing:
#    npx playwright install --with-deps chromium

# 3. Check it works
npx playwright --version
```

> Starting a brand-new Playwright project from scratch (not needed here):
> `npm init playwright@latest`

## Running the tests

```bash
npm test                 # run all tests (headless); mock app starts automatically
npm run test:headed      # run with the browser visible
npm run test:smoke       # run only @smoke tests (critical path)
npm run test:login       # Login tests only
npm run test:forgot      # Forgot Password tests only
npm run test:reset       # Reset link flow tests only
npm run report           # open the HTML report of the last run
```

Run against another environment (the mock server is then not started):

```bash
# macOS / Linux
BASE_URL=https://staging.example.com TEST_EMAIL=qa@example.com TEST_PASSWORD=******** npm test

# Windows PowerShell
$env:BASE_URL="https://staging.example.com"; $env:TEST_EMAIL="qa@example.com"; $env:TEST_PASSWORD="********"; npm test
```

To view the mock pages yourself: `npm run mock`, then open http://localhost:3000/login.

**Mock test account:** `test.user@example.com` / `Valid@123` (dummy data).

---

## Project structure

```
q2-playwright/
├── pages/                    # Page Objects – locators + actions, no assertions
│   ├── BasePage.ts           #   shared header: logo, language select, WhatsApp
│   ├── LoginPage.ts
│   ├── ForgotPasswordPage.ts
│   ├── ResetPasswordPage.ts  #   page opened from the reset email link
│   └── DashboardPage.ts
├── tests/                    # Test specs – scenarios + assertions
│   ├── login.spec.ts
│   ├── forgot-password.spec.ts
│   └── reset-password.spec.ts
├── test-data/
│   └── testData.ts           # users, passwords, expected messages, data-driven case tables
├── utils/
│   └── MailboxClient.ts      # reads reset emails from a test inbox; creates test users
├── mock-app/                 # local stand-in for the real pages + small in-memory backend
├── playwright.config.ts      # baseURL, browsers, reporters, retries, mock web server
└── package.json
```

### Design choices

- **Page Object Model:** each page class holds its locators and user actions. Tests read as
  business steps (`loginPage.login(email, password)`), and a UI change is fixed in one place.
- **BasePage:** header elements (logo, language, WhatsApp) appear on both pages, so they live
  in one parent class.
- **Stable locators:** `data-testid` attributes, not CSS classes or XPath, so styling changes
  don't break tests.
- **Data-driven negative tests:** invalid inputs are rows in `test-data/testData.ts`; one test
  body loops over them. Adding a case means adding a row.
- **No hard waits:** Playwright's auto-waiting and web-first assertions (`toHaveURL`,
  `toHaveText`) instead of `sleep`, to avoid flaky tests.
- **Config by environment:** `BASE_URL`, `TEST_EMAIL` and `TEST_PASSWORD` come from env
  variables, so no real credentials are stored in the repo.
- **Debugging:** traces, screenshots and videos are kept on failure; CI gets 1 retry.
- **Tags:** `@smoke` marks the critical path, for a quick check on every build.

---

## Test coverage

The suites follow the automation decisions from Q1. IDs match the Q1 scenarios.

| Scenario | Automate | Reason | Tests |
|---|---|---|---|
| Valid login | Yes | Every customer logs in; an outage if it breaks | L01 `@smoke`, L02 |
| Negative login | Yes | Catches regressions | L03, L04, L05a/b, L06, L07a/b (data-driven) |
| Login / Forgot Password page elements | Yes | Catches regressions | L10, L12 `@smoke`, L13, L14, L15, F11, F13 |
| Forgot Password requests | Yes | Important recovery path to be able to log in | F01 `@smoke`, F04, F05a/b, F06 |
| Reset link flows | Yes | Important recovery path to be able to log in | F02 `@smoke`, F03, F07, F08, F09, F09b |
| UI, look and page transitions | Depends | Needs human eyes, because automation checks locators, not appearance. Visual-testing tools can help but cost money. | Not automated |
| Security checks | Partial | Basic checks automated; deeper testing is manual or uses dedicated security tools | L16, L03/L04 same-message check, L18 |

### How the reset-link tests get the email

`utils/MailboxClient.ts` reads the reset email from a **test inbox**. Here, the mock app's
`/api/test/*` endpoints play that role. In a real project, only `MailboxClient` changes,
to call MailHog, Mailosaur or a similar service; the tests stay the same.

- Each reset test **creates its own user**, so changing a password never breaks another test,
  and tests can run in parallel.
- Link expiry is **simulated** through a test endpoint instead of waiting the real expiry time.

---

## Assumptions

- The real screens have the elements shown in the assignment: email, password, show/hide
  password, Log In, "Forgot password?", WhatsApp, language selector, PolicyStreet logo.
- Minimum password length is 8; emails are not case-sensitive.
- A successful login lands on a dashboard page; the logo links to the landing page.
- Error and confirmation messages are generic, so attackers can't tell which emails are registered.
- On the real site, locators would be updated to its own `data-testid`s (or role/label locators).
  Only the page objects change; the tests stay the same.
