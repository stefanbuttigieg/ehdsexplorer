import { describe, expect, it } from 'bun:test';
import { bandIndex, CATEGORIES, displayPct, estimateScores, renderLabelSvg, SAMPLE_STATE, starRating } from '../src/lib/dqul/dqul';

describe('DQUL', () => {
  it('follows the Annex III star bounds on unrounded totals', () => {
    expect([25, 25.1, 45, 45.1, 60, 60.1, 80, 80.1, 100].map(starRating)).toEqual([1, 2, 2, 3, 3, 4, 4, 5, 5]);
  });
  it('picks one colour band at each bound', () => {
    expect([0, 25, 25.1, 50, 75, 75.1, 100].map(bandIndex)).toEqual([0, 0, 1, 1, 2, 3, 3]);
  });
  it('rounds half up', () => expect([64.49, 64.5].map(displayPct)).toEqual(['64%', '65%']));
  it('fills a full circle with 12 dimensions', () => {
    const d = CATEGORIES.flatMap((c) => c.dimensions);
    expect(d).toHaveLength(12);
    expect(d.reduce((n, x) => n + x.sweep, 0)).toBe(360);
  });
  it('scores all-100 as 100', () => {
    const all = Object.fromEntries(Object.keys(SAMPLE_STATE.dimensions).map((k) => [k, 100]));
    expect(estimateScores(all, 'categories').total).toBe(100);
    expect(estimateScores(all, 'dimensions').total).toBe(100);
  });
  it('escapes user text and always marks the simulation', () => {
    const svg = renderLabelSvg({ ...SAMPLE_STATE, datasetId: '<script>x' });
    expect(svg).not.toContain('<script>');
    expect(svg).toContain('SIMULATION');
  });
});
