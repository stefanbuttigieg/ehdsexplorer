import { it, expect } from 'bun:test';
import handler from '../src/lib/services/send-unsubscribe-confirmation/index.server';
it('does not treat absent credentials as an internal email request', async () => {
  const prior = process.env['SUPABASE_SERVICE_ROLE_KEY'];
  delete process.env['SUPABASE_SERVICE_ROLE_KEY'];
  try {
    const response = await handler(new Request('https://example.org/service', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'test@example.org', unsubscribed_from: 'all' }),
    }));
    expect(response.status).toBe(403);
  } finally {
    if (prior === undefined) delete process.env['SUPABASE_SERVICE_ROLE_KEY'];
    else process.env['SUPABASE_SERVICE_ROLE_KEY'] = prior;
  }
});
