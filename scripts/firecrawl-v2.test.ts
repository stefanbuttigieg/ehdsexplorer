import { describe, expect, it } from 'bun:test';
import { existsSync, readFileSync } from 'node:fs';
import { transpileModule, ScriptTarget, ModuleKind } from 'typescript';

const names = ['firecrawl-scrape', 'check-ehds-faq-updates', 'check-eu-regulation-updates', 'fetch-eurlex-body', 'search-ehds-papers', 'sync-ehdsi-kpis'] as const;
type Name = typeof names[number];
type Handler = (req: Request) => Promise<Response>;
type Call = { url: string; body: any };

// Run the actual handlers; replace only remote services, database and timers.
function setup(name: Name, provider: (call: Call) => Response, denied = false) {
  const ported = new URL(`../src/lib/services/${name}/index.server.ts`, import.meta.url);
  const isPorted = existsSync(ported);
  let source = readFileSync(isPorted ? ported : new URL(`../supabase/functions/${name}/index.ts`, import.meta.url), 'utf8').replace(/^import .*;\r?\n/gm, '');
  if (isPorted) source = source.replace('export default async (req: Request) => {', 'serve(async (req: Request) => {').replace(/};\s*$/, '});').replace(/process\.env\["([^"]+)"\]/g, 'Deno.env.get("$1")');
  const compiled = transpileModule(source, { compilerOptions: { target: ScriptTarget.ES2022, module: ModuleKind.None } }).outputText;
  let handler: Handler = async () => new Response(null, { status: 500 });
  const calls: Call[] = [];
  const writes: { table: string; data: any }[] = [];
  function query(table: string) {
    const result = { data: table === 'eu_regulation_check_config' ? { id: 'config', is_enabled: true, target_url: 'https://example.org/regulation', last_content_hash: null } : table === 'ehdsi_sync_history' ? { id: 'sync' } : [], error: null };
    const chain: any = {
      select: () => chain, eq: () => chain, in: () => chain, limit: () => chain,
      single: async () => result,
      insert: (data: any) => { writes.push({ table, data }); return chain; },
      update: (data: any) => { writes.push({ table, data }); return chain; },
      then: (resolve: (value: typeof result) => unknown) => Promise.resolve(result).then(resolve),
    };
    return chain;
  }
  const serve = (callback: Handler) => { handler = callback; };
  new Function('Deno', 'serve', 'requireStaff', 'createClient', 'fetch', 'setTimeout', 'console', compiled)(
    { serve, env: { get: (key: string) => key === 'RESEND_API_KEY' ? undefined : 'test-configuration' } },
    serve,
    async () => denied ? Response.json({ error: 'Sign in required' }, { status: 401 }) : null,
    () => ({ from: query }),
    async (url: string, options?: RequestInit) => {
      const call = { url: String(url), body: options?.body ? JSON.parse(String(options.body)) : null };
      calls.push(call);
      if (call.url.includes('api.firecrawl.dev')) return provider(call);
      if (call.url.includes('/parse-ehds-faq')) return Response.json({ parsed: 67 });
      // Force EUR-Lex's direct strategy to reach its Firecrawl fallback.
      return new Response('Unavailable', { status: 503 });
    },
    (callback: () => void) => { callback(); return 0; },
    { log: () => {}, error: () => {} },
  );
  return {
    run: (body: Record<string, unknown> = {}) => handler(new Request('https://example.org/function', { method: 'POST', body: JSON.stringify(body) })),
    calls, writes,
    providerCalls: () => calls.filter(call => call.url.includes('api.firecrawl.dev')),
  };
}

const scrape = (data: object) => Response.json({ success: true, data });

describe('Firecrawl REST v2 migration', () => {
  it('keeps scrape results, location/basic proxy and fresh-content options compatible', async () => {
    const app = setup('firecrawl-scrape', () => scrape({ markdown: '# Source' }));
    const response = await app.run({ url: 'example.org', options: { formats: ['markdown', 'html'], onlyMainContent: false, waitFor: 10000, location: { country: 'FI', languages: ['fi'] } } });
    expect(await response.json()).toEqual({ success: true, data: { markdown: '# Source' } });
    expect(app.providerCalls()[0]).toEqual({ url: 'https://api.firecrawl.dev/v2/scrape', body: { url: 'https://example.org', maxAge: 0, formats: ['markdown', 'html'], onlyMainContent: false, waitFor: 10000, location: { country: 'FI', languages: ['fi'] }, proxy: 'basic' } });
  });

  it('preserves provider error status for the scrape caller', async () => {
    const app = setup('firecrawl-scrape', () => Response.json({ error: 'Insufficient credits' }, { status: 402 }));
    const response = await app.run({ url: 'example.org' });
    expect(response.status).toBe(402);
    expect(await response.json()).toEqual({ success: false, error: 'Insufficient credits' });
  });

  it('finds the FAQ PDF from v2 data.links and passes it to the existing parser', async () => {
    const pdf = 'https://health.ec.europa.eu/ehds_qa.pdf';
    const app = setup('check-ehds-faq-updates', () => scrape({ links: ['https://example.org', pdf] }));
    expect(await (await app.run()).json()).toEqual({ success: true, parsed: 67 });
    expect(app.calls.find(call => call.url.includes('/parse-ehds-faq'))?.body).toEqual({ pdf_url: pdf });
    expect(app.providerCalls()[0].url).toBe('https://api.firecrawl.dev/v2/scrape');
    expect(app.providerCalls()[0].body).toMatchObject({ formats: ['links'], onlyMainContent: false, maxAge: 0 });
  });

  it('retains FAQ fallback when scraping fails', async () => {
    const app = setup('check-ehds-faq-updates', () => new Response('Unavailable', { status: 503 }));
    await app.run();
    expect(app.calls.find(call => call.url.includes('/parse-ehds-faq'))?.body.pdf_url).toContain('filename=ehealth_ehds_qa_en.pdf');
  });

  it('uses v2 markdown and metadata for regulation update writes', async () => {
    const app = setup('check-eu-regulation-updates', () => scrape({ markdown: '# Current regulation', metadata: { title: 'Regulation', description: 'Updated' } }));
    expect(await (await app.run()).json()).toMatchObject({ success: true, changed: true });
    expect(app.providerCalls()[0]).toEqual({ url: 'https://api.firecrawl.dev/v2/scrape', body: { url: 'https://example.org/regulation', maxAge: 0, formats: ['markdown'], onlyMainContent: true } });
    expect(app.writes.find(write => write.table === 'eu_regulation_updates')?.data).toMatchObject({ title: 'Regulation', description: 'Updated', scraped_content: '# Current regulation', status: 'new' });
  });

  it('retains EUR-Lex fallback text, HTML and source URL', async () => {
    const content = 'Article 1\n' + 'Legal content. '.repeat(100);
    const app = setup('fetch-eurlex-body', () => scrape({ markdown: content, html: '<p>Legal content</p>' }));
    const response = await app.run({ celexNumber: '32025R0327', languageCode: 'en' });
    expect(await response.json()).toEqual({ success: true, content, html: '<p>Legal content</p>', urlUsed: 'https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:32025R0327' });
    expect(app.providerCalls()[0]).toMatchObject({ url: 'https://api.firecrawl.dev/v2/scrape', body: { formats: ['markdown', 'html'], onlyMainContent: false, waitFor: 5000, maxAge: 0 } });
  });

  it('reads only data.web search results and retains deduplication and excluded domains', async () => {
    const app = setup('search-ehds-papers', () => Response.json({ success: true, data: { web: [{ url: 'https://pubmed.ncbi.nlm.nih.gov/123/', title: 'EHDS Study' }, { url: 'https://facebook.com/ehds', title: 'Social' }], news: [{ url: 'https://example.org/news', title: 'Not requested' }], images: [] } }));
    expect(await (await app.run()).json()).toMatchObject({ success: true, searched: 7, found: 1, added: 1, papers: ['EHDS Study'] });
    expect(app.providerCalls()).toHaveLength(7);
    for (const call of app.providerCalls()) {
      expect(call.url).toBe('https://api.firecrawl.dev/v2/search');
      expect(call.body.limit).toBe(10);
    }
    expect(app.writes.filter(write => write.table === 'published_works')).toHaveLength(1);
  });

  it('handles empty web searches without treating news as papers', async () => {
    const app = setup('search-ehds-papers', () => Response.json({ success: true, data: { news: [] } }));
    expect(await (await app.run()).json()).toMatchObject({ success: true, found: 0, added: 0 });
  });

  it('requests v2 JSON schema and stages extracted country metrics for review', async () => {
    const app = setup('sync-ehdsi-kpis', () => scrape({ json: { countries: [{ country_name: 'Finland', eprescriptions: 12, patient_summaries: 8, pharmacies: 4, hospitals: 2 }] } }));
    expect(await (await app.run({ manual: true })).json()).toMatchObject({ success: true, fetched: 4, new: 4 });
    const call = app.providerCalls()[0];
    expect(call.url).toBe('https://api.firecrawl.dev/v2/scrape');
    expect(call.body).toMatchObject({ maxAge: 0, waitFor: 10000 });
    expect(call.body).not.toHaveProperty('extract');
    expect(call.body.formats).toHaveLength(1);
    expect(call.body.formats[0]).toMatchObject({ type: 'json', schema: { type: 'object', properties: { countries: { type: 'array' } } } });
    expect(call.body.formats[0].prompt).toContain('country-level KPI data');
    const rows = app.writes.find(write => write.table === 'ehdsi_kpi_staging')?.data;
    expect(rows.map((row: any) => [row.country_code, row.kpi_id, row.value])).toEqual([['FI', 'KPI-1.3', 12], ['FI', 'KPI-1.5', 8], ['FI', 'KPI-1.9.1', 4], ['FI', 'KPI-1.9.2', 2]]);
    expect(rows.every((row: any) => row.status === undefined)).toBe(true); // existing pending default, no auto-approval
  });

  it('keeps the 27-country baseline when v2 JSON contains no countries', async () => {
    const app = setup('sync-ehdsi-kpis', () => scrape({ json: { countries: [] } }));
    expect(await (await app.run()).json()).toMatchObject({ success: true, fetched: 27 });
    expect(app.writes.find(write => write.table === 'ehdsi_kpi_staging')?.data).toHaveLength(27);
  });

  it.each(['firecrawl-scrape', 'check-ehds-faq-updates', 'search-ehds-papers', 'sync-ehdsi-kpis'] as Name[])('%s still denies unauthenticated callers before paid calls or writes', async (name) => {
    const app = setup(name, () => scrape({}), true);
    expect((await app.run()).status).toBe(401);
    expect(app.calls).toHaveLength(0);
    expect(app.writes).toHaveLength(0);
  });
});

for (const name of ["check-eu-regulation-updates", "fetch-eurlex-body"] as const) {
  it(`${name} rejects anonymous calls before scraping or writes`, async () => {
    const context = setup(name, () => scrape({ markdown: "sample" }), true);
    expect((await context.run({ url: "https://example.org" })).status).toBe(401);
    expect(context.calls).toHaveLength(0);
    expect(context.writes).toHaveLength(0);
  });
}
