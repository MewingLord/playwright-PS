// Mock app: static pages + a tiny in-memory backend (no dependencies).
// /api/*       – what the real product would expose (login, forgot, reset)
// /api/test/*  – test-only helpers that stand in for a test inbox (MailHog/Mailosaur)
//                and for test-data setup. They would never exist in production.
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = process.env.PORT || 3000;
const ROOT = __dirname;
const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript' };
const PAGES = {
  '/': 'landing.html',
  '/login': 'login.html',
  '/forgot-password': 'forgot-password.html',
  '/reset-password': 'reset-password.html',
  '/dashboard': 'dashboard.html',
};

const PASSWORD_RULE = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;

// In-memory state
const users = new Map([['test.user@example.com', 'Valid@123']]); // seeded account
const tokens = new Map(); // token -> { email, used, expired }
const outbox = new Map(); // email -> [{ link, sentAt }]

function json(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(body));
}

function readBody(req) {
  return new Promise((resolve) => {
    let data = '';
    req.on('data', (c) => (data += c));
    req.on('end', () => {
      try { resolve(JSON.parse(data || '{}')); } catch { resolve({}); }
    });
  });
}

async function handleApi(req, res, url) {
  const body = req.method === 'POST' ? await readBody(req) : {};
  const email = String(body.email ?? url.searchParams.get('email') ?? '').trim().toLowerCase();

  // ---- Product API ----
  if (req.method === 'POST' && url.pathname === '/api/login') {
    if (users.get(email) === body.password) return json(res, 200, { email });
    return json(res, 401, { message: 'Invalid email or password' });
  }

  if (req.method === 'POST' && url.pathname === '/api/forgot-password') {
    if (users.has(email)) {
      const token = crypto.randomBytes(16).toString('hex');
      tokens.set(token, { email, used: false, expired: false });
      const link = `http://${req.headers.host}/reset-password?token=${token}`;
      outbox.set(email, [...(outbox.get(email) ?? []), { link, sentAt: Date.now() }]);
    }
    // Same response either way: no account enumeration.
    return json(res, 200, { message: 'If an account exists for this email, a reset link has been sent.' });
  }

  if (req.method === 'POST' && url.pathname === '/api/reset-password') {
    const t = tokens.get(body.token);
    if (!t || t.used) return json(res, 400, { message: 'This reset link is invalid or has already been used' });
    if (t.expired) return json(res, 400, { message: 'This reset link has expired' });
    if (!PASSWORD_RULE.test(body.password ?? '')) {
      return json(res, 400, { message: 'Password must be at least 8 characters with uppercase, lowercase, number and symbol' });
    }
    users.set(t.email, body.password);
    t.used = true;
    return json(res, 200, { message: 'Password updated successfully' });
  }

  // ---- Test-only helpers ----
  if (req.method === 'POST' && url.pathname === '/api/test/users') {
    users.set(email, body.password);
    return json(res, 201, { email });
  }

  if (req.method === 'GET' && url.pathname === '/api/test/inbox') {
    const mails = outbox.get(email) ?? [];
    if (!mails.length) return json(res, 404, { message: 'No email' });
    return json(res, 200, mails[mails.length - 1]);
  }

  if (req.method === 'POST' && url.pathname === '/api/test/expire-token') {
    const t = tokens.get(body.token);
    if (!t) return json(res, 404, { message: 'Unknown token' });
    t.expired = true;
    return json(res, 200, { ok: true });
  }

  return json(res, 404, { message: 'Not found' });
}

http
  .createServer((req, res) => {
    const url = new URL(req.url, `http://${req.headers.host}`);
    if (url.pathname.startsWith('/api/')) return handleApi(req, res, url);

    const file = PAGES[url.pathname] ?? url.pathname.replace(/^\/+/, '');
    const fullPath = path.join(ROOT, file);
    if (!fullPath.startsWith(ROOT) || !fs.existsSync(fullPath) || fs.statSync(fullPath).isDirectory()) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      return res.end('Not found');
    }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(fullPath)] ?? 'text/plain' });
    fs.createReadStream(fullPath).pipe(res);
  })
  .listen(PORT, () => console.log(`Mock app running at http://localhost:${PORT}`));
