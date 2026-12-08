import { describe, expect, it } from 'bun:test';
import { bandIndex, CATEGORIES, computeLevel, computeScores, displayPct, MATURITY_DIMENSIONS, metricId, MODIFICATION_DIMENSIONS, renderLabelSvg, SAMPLE_STATE, starRating } from '../src/lib/dqul/dqul';

const dims = CATEGORIES.flatMap((c) => c.dimensions);
const all = (f: (k: number) => number) => Object.fromEntries(dims.flatMap((d) => d.metrics.map((m) => [metricId(d, m), f(m.options.length - 1)])));

describe('DQUL', () => {
  it('follows the Annex III star bounds on unrounded totals', () => {
    expect([25, 25.1, 45, 45.1, 60, 60.1, 80, 80.1, 100].map(starRating)).toEqual([1, 2, 2, 3, 3, 4, 4, 5, 5]);
  });
  it('picks one colour band at each bound', () => {
    expect([0, 25, 25.1, 50, 75, 75.1, 100].map(bandIndex)).toEqual([0, 0, 1, 1, 2, 3, 3]);
  });
  it('rounds half up', () => expect([64.49, 64.5].map(displayPct)).toEqual(['64%', '65%']));
  it('uses Annex II Table 1 weights summing to 100 % and a full circle', () => {
    expect(dims).toHaveLength(12);
    expect(dims.reduce((n, d) => n + d.weight, 0)).toBe(100);
    expect(dims.reduce((n, x) => n + x.sweep, 0)).toBe(360);
    for (const d of dims) expect(d.metrics.reduce((n, m) => n + m.weight, 0)).toBe(100);
  });
  it('scores best options 100 % and lowest options 0 %', () => {
    expect(computeScores(all((k) => k)).total).toBeCloseTo(100);
    expect(computeScores(all(() => 0)).total).toBe(0);
  });
  it('applies metric and dimension weights', () => {
    // Only the data dictionary complete: 60 % of Metadata (8 %) = 4.8 %
    const s = computeScores({ 'metadata.dictionary': 2 });
    expect(s.dimensions.metadata).toBeCloseTo(60);
    expect(s.total).toBeCloseTo(4.8);
    // Only accessibility 1 of 2: 50 % of 9 % = 4.5 %
    expect(computeScores({ 'accessibility.accessibility': 1 }).total).toBeCloseTo(4.5);
  });
  it('averages levels and rounds half up (Annex II B)', () => {
    expect(computeLevel({ improvement: 2, enrichment: 1 }, MODIFICATION_DIMENSIONS)).toBe(2);
    expect(computeLevel({ collection: 1, management: 1, infrastructure: 2 }, MATURITY_DIMENSIONS)).toBe(1);
  });
  it('escapes user text and always marks the simulation', () => {
    const svg = renderLabelSvg({ ...SAMPLE_STATE, datasetId: '<script>x' });
    expect(svg).not.toContain('<script>');
    expect(svg).toContain('SIMULATION');
  });
});

describe('inner ring categories', () => {
  it('are the sum of dimension contributions and add up to the total', () => {
    const all = (v: number) => Object.fromEntries(CATEGORIES.flatMap((c) => c.dimensions.flatMap((d) => d.metrics.map((mt) => [metricId(d, mt), v ? mt.options.length - 1 : 0]))));
    const full = computeScores(all(1));
    expect(full.categories).toEqual({ access: 9, coverage: 13, documentation: 24, technical: 54 });
    const s = computeScores(SAMPLE_STATE.answers);
    const sum = Object.values(s.categories).reduce((a, b) => a + b, 0);
    expect(sum).toBeCloseTo(s.total, 9);
  });
});
