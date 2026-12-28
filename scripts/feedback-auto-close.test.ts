import { describe, expect, it } from 'bun:test';
import { readFileSync } from 'node:fs';
import { transpileModule, ScriptTarget, ModuleKind } from 'typescript';

type Handler = (req: Request) => Promise<Response>;

// Runs the real nightly comment refresh; only the database, the Commission portal and the scheduler check are replaced.
function setup({ scheduled, due = [] as { act_id: string; newly_closed: boolean }[], lastRunAt = null as string | null }) {
  const source = readFileSync(new URL('../supabase/functions/sync-act-feedback/index.ts', import.meta.url), 'utf8').replace(/^import .*;\r?\n/gm, '');
  const compiled = transpileModule(source, { compilerOptions: { target: ScriptTarget.ES2022, module: ModuleKind.None } }).outputText;
  const acts = [
    { id: 'open-1', status: 'feedback', feedback_link: 'https://ec.europa.eu/initiatives/1', official_link: null },
    { id: 'expired-1', status: 'feedback-closed', feedback_link: 'https://ec.europa.eu/initiatives/2', official_link: null },
    { id: 'old-closed', status: 'feedback-closed', feedback_link: 'https://ec.europa.eu/initiatives/3', official_link: null },
    { id: 'adopted-1', status: 'adopted', feedback_link: 'https://ec.europa.eu/initiatives/4', official_link: null },
  ];
  const rpcs: string[] = [];
  const portal: string[] = [];
  const locks: any[] = [];
  function from(table: string) {
    const filters: [string, any][] = [];
    const rows = () => table !== 'implementing_acts' ? [] : acts.filter((a: any) => filters.every(([k, v]) => Array.isArray(v) ? v.includes(a[k]) : a[k] === v));
    const chain: any = {
      select: () => chain, is: () => chain, limit: () => chain, or: () => chain,
      eq: (k: string, v: any) => { filters.push([k, v]); return chain; },
      in: (k: string, v: any[]) => { filters.push([k, v]); return chain; },
      maybeSingle: async () => ({ data: table === 'feedback_sync_lock' ? { id: 'act-feedback', locked_until: '2000-01-01T00:00:00Z', last_run_at: lastRunAt, paused_reason: null } : null, error: null }),
      upsert: (data: any) => { if (table === 'feedback_sync_lock') locks.push(data); return Promise.resolve({ error: null }); },
      update: () => chain,
      then: (resolve: (v: any) => unknown) => Promise.resolve({ data: rows(), error: null }).then(resolve),
    };
    return chain;
  }
  let handler: Handler = async () => new Response(null, { status: 500 });
  new Function('Deno', 'isScheduledCall', 'createClient', 'fetch', compiled)(
    { serve: (h: Handler) => { handler = h; }, env: { get: () => 'test-configuration' } },
    async () => scheduled,
    () => ({ from, rpc: async (name: string) => { rpcs.push(name); return { data: due, error: null }; }, auth: { getUser: async () => ({ data: { user: null } }) } }),
    async (url: string) => { portal.push(String(url).match(/groupInitiatives\/(\d+)/)?.[1] ?? 'other'); return Response.json({ publications: [] }); },
  );
  return { run: (body: object) => handler(new Request('https://example.org/fn', { method: 'POST', body: JSON.stringify(body) })), rpcs, portal, locks };
}

describe('feedback periods past their deadline', () => {
  it('closes them on the nightly run and refreshes their comments before the open acts', async () => {
    const app = setup({ scheduled: true, due: [{ act_id: 'expired-1', newly_closed: true }] });
    const body = await (await app.run({ scheduled: true })).json();
    expect(app.rpcs).toEqual(['close_expired_feedback_periods']);
    expect(body.closed).toEqual(['expired-1']);
    // initiative 2 = the act that just closed, 1 = still open; closed-and-refreshed and adopted acts are left alone
    expect(app.portal).toEqual(['2', '1']);
    expect(app.locks.at(-1).last_run_at).toBeTruthy();
  });

  it('does not close or refresh anything for a caller who is neither the scheduler nor staff', async () => {
    const app = setup({ scheduled: false });
    const response = await app.run({ scheduled: true });
    expect(response.status).toBe(403);
    expect(app.rpcs).toEqual([]);
    expect(app.portal).toEqual([]);
  });

  it('runs at most once a day', async () => {
    const app = setup({ scheduled: true, lastRunAt: new Date(Date.now() - 3600_000).toISOString() });
    expect(await (await app.run({ scheduled: true })).json()).toEqual({ skipped: 'ran recently' });
    expect(app.rpcs).toEqual([]);
  });
});
