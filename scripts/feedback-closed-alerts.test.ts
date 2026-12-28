import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { buildFeedbackClosedAlerts, sendFeedbackClosedAlerts } from '../supabase/functions/sync-act-feedback/close-alerts';
import manage from '../src/lib/services/handle-unsubscribe/index.server';

const acts = [
  { id: 'art-15-1', title: 'Exchange Format', feedback_deadline: '21 December 2026' },
  { id: 'art-40', title: 'Labelling <rules>', feedback_deadline: '17 December 2026' },
];
const sub = (email: string, token: string, actId: string | null, verified = true) =>
  ({ email, unsubscribe_token: token, implementing_act_id: actId, subscribe_all: actId === null, verified });

describe('feedback-closed emails', () => {
  it('sends each subscriber one email covering only the acts they follow', () => {
    const alerts = buildFeedbackClosedAlerts(acts, [
      sub('all@example.org', 'tok-all', null),
      sub('one@example.org', 'tok-one', 'art-40'),
      sub('One@example.org', 'tok-one-b', 'art-40'),
      sub('other@example.org', 'tok-other', 'art-99'),
      sub('pending@example.org', 'tok-pending', null, false),
    ], 'https://ehdsexplorer.eu');
    expect(alerts.map(a => a.to[0])).toEqual(['all@example.org', 'one@example.org']);
    expect(alerts[0]!.subject).toBe('2 EHDS implementing act feedback periods have closed');
    expect(alerts[1]!.subject).toBe('Feedback period closed: Labelling <rules>');
    expect(alerts[1]!.html).toContain('Labelling &lt;rules&gt;');
    expect(alerts[1]!.html).not.toContain('Exchange Format');
    expect(alerts[1]!.html).toContain('https://ehdsexplorer.eu/manage-subscription?token=tok-one');
    expect(alerts[1]!.html).toContain('https://ehdsexplorer.eu/unsubscribe?token=tok-one');
    expect(alerts[1]!.html).toContain('https://ehdsexplorer.eu/implementing-acts/art-40');
  });

  it('reports a provider failure instead of failing the nightly run', async () => {
    const original = globalThis.fetch;
    globalThis.fetch = (async () => new Response('rate limited', { status: 429 })) as unknown as typeof fetch;
    try {
      const result = await sendFeedbackClosedAlerts('key', acts, [sub('all@example.org', 't', null)], 'https://ehdsexplorer.eu');
      expect(result).toMatchObject({ recipients: 1, sent: 0 });
      expect(result.error).toContain('429');
    } finally { globalThis.fetch = original; }
  });
});

describe('manage alerts page', () => {
  const mine = '11111111-1111-4111-8111-111111111111';
  const theirs = '22222222-2222-4222-8222-222222222222';
  let rows: any[];
  let mails: any[];
  const original = globalThis.fetch;
  const call = async (body: object) => {
    const res = await manage(new Request('https://example.org/api/services/handle-unsubscribe', { method: 'POST', body: JSON.stringify(body) }));
    return { status: res.status, body: await res.json() };
  };

  beforeEach(() => {
    process.env['SUPABASE_URL'] = 'https://cloud.example.org';
    process.env['SUPABASE_SERVICE_ROLE_KEY'] = 'service-sample';
    process.env['RESEND_API_KEY'] = 're_sample';
    rows = [
      { id: 'a', email: 'me@example.org', unsubscribe_token: mine, implementing_act_id: null, subscribe_all: true, verified: true, created_at: '2026-01-02', implementing_acts: null },
      { id: 'b', email: 'me@example.org', unsubscribe_token: '33333333-3333-4333-8333-333333333333', implementing_act_id: 'art-40', subscribe_all: false, verified: true, created_at: '2026-01-01', implementing_acts: { title: 'Labelling' } },
      { id: 'c', email: 'them@example.org', unsubscribe_token: theirs, implementing_act_id: null, subscribe_all: true, verified: true, created_at: '2026-01-01', implementing_acts: null },
    ];
    mails = [];
    globalThis.fetch = (async (input: string | URL | Request, init?: RequestInit) => {
      const req = input instanceof Request ? input : new Request(String(input), init);
      const url = new URL(req.url);
      if (url.hostname === 'api.resend.com') { mails.push(await req.json()); return Response.json({ id: 'mail' }); }
      const p = url.searchParams;
      const match = (r: any) =>
        (!p.get('unsubscribe_token') || `eq.${r.unsubscribe_token}` === p.get('unsubscribe_token')) &&
        (!p.get('email') || `eq.${r.email}` === p.get('email')) &&
        (!p.get('id') || p.get('id')!.replace(/^in\.\(|\)$/g, '').split(',').map(v => v.replace(/"/g, '')).includes(r.id));
      if (req.method === 'DELETE') { rows = rows.filter(r => !match(r)); return new Response(null, { status: 204 }); }
      return Response.json(rows.filter(match));
    }) as typeof fetch;
  });
  afterEach(() => { globalThis.fetch = original; });

  it("shows a subscriber their own alerts only, without anyone's private links", async () => {
    const { status, body } = await call({ token: mine, action: 'list' });
    expect(status).toBe(200);
    expect(body.email).toBe('me@example.org');
    expect(body.subscriptions.map((s: any) => s.id)).toEqual(['a', 'b']);
    expect(JSON.stringify(body)).not.toContain('unsubscribe_token');
    expect(JSON.stringify(body)).not.toContain('them@example.org');
  });

  it('rejects an unknown link', async () => {
    expect((await call({ token: '44444444-4444-4444-8444-444444444444', action: 'list' })).status).toBe(404);
  });

  it("cannot remove another person's alert", async () => {
    expect((await call({ token: mine, subscription_id: 'c' })).status).toBe(404);
    expect(rows).toHaveLength(3);
    expect(mails).toEqual([]);
  });

  it('removes one alert, or all of them, and confirms by email to the owner', async () => {
    expect((await call({ token: mine, subscription_id: 'b' })).body).toEqual({ success: true, removed: ['b'] });
    rows.push({ id: 'd', email: 'me@example.org', unsubscribe_token: '55555555-5555-4555-8555-555555555555', implementing_act_id: 'art-40', subscribe_all: false, verified: true, created_at: '2026-01-01', implementing_acts: { title: 'Labelling' } });
    // removing the alert the link belongs to hands back a working link for the remaining alert
    const moved = (await call({ token: mine, subscription_id: 'a' })).body;
    expect(moved.next_token).toBe('55555555-5555-4555-8555-555555555555');
    expect((await call({ token: moved.next_token, action: 'list' })).body.subscriptions.map((x: any) => x.id)).toEqual(['d']);
    rows.unshift({ id: 'a', email: 'me@example.org', unsubscribe_token: mine, implementing_act_id: null, subscribe_all: true, verified: true, created_at: '2026-01-02', implementing_acts: null });
    rows = rows.filter(r => r.id !== 'd');
    expect(rows.map(r => r.id)).toEqual(['a', 'c']);
    expect(mails[0].to).toEqual(['me@example.org']);
    expect((await call({ token: mine, all: true })).body.removed).toEqual(['a']);
    expect(rows.map(r => r.id)).toEqual(['c']);
  });
});
