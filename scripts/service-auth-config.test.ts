import { afterEach, beforeEach, describe, expect, test } from 'bun:test';
import { requireStaff, requireUser } from '../src/lib/services/_shared/auth-guard';
import { requireVerifiedSession } from '../src/lib/services/_shared/mfa-access';
import analytics from '../src/lib/services/get-umami-analytics/index.server';

const names = ['SUPABASE_URL', 'SUPABASE_PUBLISHABLE_KEY', 'SUPABASE_ANON_KEY', 'SUPABASE_SERVICE_ROLE_KEY', 'UMAMI_API_TOKEN', 'VITE_UMAMI_WEBSITE_ID'] as const;
const saved = Object.fromEntries(names.map(name => [name, process.env[name]]));
const originalFetch = globalThis.fetch;
let validUser = true;
let verified = true;
let roleAllowed = true;
let requests: { path: string; key: string | null; authorization: string | null }[] = [];
const token = 'sample.user.token';
const request = () => new Request('https://example.org/api/services/get-umami-analytics', { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: '{}' });

beforeEach(() => {
  process.env['SUPABASE_URL'] = 'https://cloud.example.org';
  process.env['SUPABASE_PUBLISHABLE_KEY'] = 'sb_publishable_sample';
  delete process.env['SUPABASE_ANON_KEY'];
  delete process.env['SUPABASE_SERVICE_ROLE_KEY'];
  delete process.env['UMAMI_API_TOKEN'];
  delete process.env['VITE_UMAMI_WEBSITE_ID'];
  validUser = verified = roleAllowed = true;
  requests = [];
  globalThis.fetch = (async (input: string | URL | Request, init?: RequestInit) => {
    const url = new URL(input instanceof Request ? input.url : String(input));
    const headers = new Headers(init?.headers);
    requests.push({ path: url.pathname, key: headers.get('apikey'), authorization: headers.get('Authorization') });
    if (url.pathname === '/auth/v1/user') return validUser
      ? Response.json({ id: 'sample-user', email: 'sample@example.org' })
      : Response.json({ message: 'Invalid token' }, { status: 401 });
    if (url.pathname.startsWith('/rest/v1/rpc/')) return Response.json(url.pathname.endsWith('is_mfa_session_verified') ? verified : roleAllowed);
    throw new Error(`Unexpected request: ${url.pathname}`);
  }) as typeof fetch;
});

afterEach(() => {
  globalThis.fetch = originalFetch;
  for (const name of names) {
    const value = saved[name];
    if (value === undefined) delete process.env[name];
    else process.env[name] = value;
  }
});

describe('migrated service authorization configuration', () => {
  test('staff checks use the current publishable key and preserve caller credentials', async () => {
    expect(await requireStaff(request())).toBeNull();
    expect(requests.length).toBe(2);
    for (const call of requests) {
      expect(call.key).toBe('sb_publishable_sample');
      expect(call.authorization).toBe(`Bearer ${token}`);
    }
  });
  test('current key takes precedence over the legacy setting', async () => {
    process.env['SUPABASE_ANON_KEY'] = 'legacy-sample';
    expect(await requireUser(request())).toEqual({ userId: 'sample-user' });
    expect(requests[0]?.key).toBe('sb_publishable_sample');
  });
  test('legacy deployments retain their public-key fallback', async () => {
    delete process.env['SUPABASE_PUBLISHABLE_KEY'];
    process.env['SUPABASE_ANON_KEY'] = 'legacy-sample';
    expect(await requireStaff(request(), { adminOnly: true })).toBeNull();
    expect(requests.every(call => call.key === 'legacy-sample')).toBe(true);
    expect(requests.map(call => call.path)).toEqual(['/auth/v1/user', '/rest/v1/rpc/has_role', '/rest/v1/rpc/has_role']);
  });
  test('anonymous analytics requests remain denied without configuration', async () => {
    delete process.env['SUPABASE_PUBLISHABLE_KEY'];
    const response = await analytics(new Request('https://example.org', { method: 'POST', body: '{}' }));
    expect(response.status).toBe(401);
    expect(requests).toHaveLength(0);
  });
  test('invalid analytics credentials return 401 instead of a configuration crash', async () => {
    validUser = false;
    expect((await analytics(request())).status).toBe(401);
    expect(requests).toHaveLength(1);
  });
  test('non-staff analytics callers remain forbidden', async () => {
    roleAllowed = false;
    expect((await analytics(request())).status).toBe(403);
  });
  test('authorized analytics requests reach the existing configuration response', async () => {
    const response = await analytics(request());
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ configured: false, error: 'Umami not configured' });
  });
  test('verified-session checks use the current key without bypassing verification', async () => {
    expect(await requireVerifiedSession(request())).toBeNull();
    expect(requests.every(call => call.key === 'sb_publishable_sample')).toBe(true);
    verified = false;
    expect((await requireVerifiedSession(request()))?.status).toBe(403);
  });
});
