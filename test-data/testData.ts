/**
 * Dummy test data. Credentials can be overridden with environment variables
 * so real secrets never live in the repo:
 *   TEST_EMAIL=... TEST_PASSWORD=... npx playwright test
 */
export const users = {
  valid: {
    email: process.env.TEST_EMAIL ?? 'test.user@example.com',
    password: process.env.TEST_PASSWORD ?? 'Valid@123',
  },
  unregistered: {
    email: 'no.such.user@example.com',
    password: 'Valid@123',
  },
};

export const messages = {
  invalidCredentials: 'Invalid email or password',
  emailRequired: 'Email is required',
  invalidEmail: 'Please enter a valid email',
  passwordRequired: 'Password is required',
  passwordTooShort: 'Password must be at least 8 characters',
  resetSent: 'If an account exists for this email, a reset link has been sent.',
  passwordUpdated: 'Password updated successfully',
  linkUsed: 'This reset link is invalid or has already been used',
  linkExpired: 'This reset link has expired',
  weakPassword: 'Password must be at least 8 characters with uppercase, lowercase, number and symbol',
  passwordMismatch: 'Passwords do not match',
};

export const passwords = {
  original: 'Original@123',
  new: 'NewPass@456',
  weak: 'password',
};

export const urls = {
  whatsapp: 'https://wa.me/60123456789',
};

type Field = 'emailError' | 'passwordError' | 'loginError';

/** Data-driven negative login cases: one test body, many inputs. */
export const invalidLoginCases: { id: string; title: string; email: string; password: string; field: Field; message: string }[] = [
  { id: 'L03', title: 'registered email + wrong password', email: users.valid.email, password: 'Wrong@123', field: 'loginError', message: messages.invalidCredentials },
  { id: 'L04', title: 'unregistered email', email: users.unregistered.email, password: users.unregistered.password, field: 'loginError', message: messages.invalidCredentials },
  { id: 'L05a', title: 'email without @', email: 'testuser.example.com', password: users.valid.password, field: 'emailError', message: messages.invalidEmail },
  { id: 'L05b', title: 'email without domain', email: 'test.user@', password: users.valid.password, field: 'emailError', message: messages.invalidEmail },
  { id: 'L06', title: 'password shorter than 8 characters', email: users.valid.email, password: 'Ab@1', field: 'passwordError', message: messages.passwordTooShort },
  { id: 'L07a', title: 'empty email', email: '', password: users.valid.password, field: 'emailError', message: messages.emailRequired },
  { id: 'L07b', title: 'empty password', email: users.valid.email, password: '', field: 'passwordError', message: messages.passwordRequired },
];

/** Data-driven negative Forgot Password cases. */
export const invalidResetCases = [
  { id: 'F05a', title: 'email without @', email: 'testuser.example.com', message: messages.invalidEmail },
  { id: 'F05b', title: 'email with spaces only', email: '   ', message: messages.emailRequired },
  { id: 'F06', title: 'empty email', email: '', message: messages.emailRequired },
];
