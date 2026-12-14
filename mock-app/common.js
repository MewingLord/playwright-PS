// Shared mock behaviour: language switch. Text nodes carry data-i18n keys.
const I18N = {
  en: {
    loginTitle: 'Log in',
    forgotTitle: 'Forgot Password',
    email: 'Email',
    password: 'Password',
    loginBtn: 'Log In',
    forgotLink: 'Forgot password?',
    submitBtn: 'Send Reset Link',
    backLink: 'Back to Login',
  },
  ms: {
    loginTitle: 'Log Masuk',
    forgotTitle: 'Lupa Kata Laluan',
    email: 'E-mel',
    password: 'Kata Laluan',
    loginBtn: 'Log Masuk',
    forgotLink: 'Lupa kata laluan?',
    submitBtn: 'Hantar Pautan',
    backLink: 'Kembali ke Log Masuk',
  },
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function applyLanguage(lang) {
  document.documentElement.lang = lang;
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const text = I18N[lang][el.dataset.i18n];
    if (text) el.textContent = text;
  });
}

document.addEventListener('DOMContentLoaded', () => {
  const select = document.querySelector('[data-testid="language-select"]');
  if (select) select.addEventListener('change', () => applyLanguage(select.value));
});
