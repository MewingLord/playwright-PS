import { APIRequestContext, expect } from '@playwright/test';

/**
 * Reads reset emails from a test inbox.
 *
 * Here it talks to the mock app's /api/test/* endpoints. In a real project only this
 * class changes: point it at MailHog, Mailosaur or a similar test-inbox API.
 * The tests themselves stay the same.
 */
export class MailboxClient {
  constructor(private readonly request: APIRequestContext) {}

  /** Create a fresh user so each test has its own data (safe in parallel). */
  async createUser(password: string): Promise<string> {
    const email = `reset.${Date.now()}.${Math.floor(Math.random() * 1e6)}@example.com`;
    const res = await this.request.post('/api/test/users', { data: { email, password } });
    expect(res.ok()).toBeTruthy();
    return email;
  }

  /** Wait for the reset email to arrive, then return the link inside it. */
  async getLatestResetLink(email: string): Promise<string> {
    let link = '';
    await expect
      .poll(
        async () => {
          const res = await this.request.get('/api/test/inbox', { params: { email } });
          if (!res.ok()) return '';
          link = (await res.json()).link;
          return link;
        },
        { message: `reset email for ${email}`, timeout: 10_000 },
      )
      .not.toBe('');
    return link;
  }

  /** True if any email was sent to this address. */
  async hasEmail(email: string): Promise<boolean> {
    const res = await this.request.get('/api/test/inbox', { params: { email } });
    return res.ok();
  }

  /** Simulate time passing until the link expires (avoids waiting real minutes). */
  async expireLink(resetLink: string): Promise<void> {
    const token = new URL(resetLink).searchParams.get('token');
    const res = await this.request.post('/api/test/expire-token', { data: { token } });
    expect(res.ok()).toBeTruthy();
  }
}
