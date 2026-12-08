/**
 * EHDS Data Quality and Utility Label (DQUL): data, scoring and SVG rendering.
 * Source: draft implementing act under Art. 78 EHDS, Annex III, Ares(2026)11261333.
 * Stars, colours and label elements follow Annex III.
 * PROVISIONAL: estimateScores() is NOT the Annex II formula. Replace it when that is coded.
 */
export type CategoryKey = 'technical' | 'access' | 'coverage' | 'documentation';
export type ScoreMethod = 'categories' | 'dimensions' | 'manual';

export interface Dimension { key: string; name: string; lines: string[]; sweep: number }
export interface Category {
  key: CategoryKey; name: string; lines: string[]; color: string;
  bands: [string, string, string, string]; dimensions: Dimension[];
}

const dim = (key: string, name: string, sweep: number, lines = [name]): Dimension => ({ key, name, sweep, lines });

/** Clockwise from 3 o'clock. Sweeps (degrees) approximate the Annex III figure; they are not weights. */
export const CATEGORIES: Category[] = [
  { key: 'access', name: 'Information on access and provision', lines: ['Information', 'on access', 'and provision'],
    color: '#004190', bands: ['#D1DDEC', '#A4BCD9', '#769BC5', '#4879B2'],
    dimensions: [dim('accessibility', 'Data accessibility', 36, ['Data', 'accessibility'])] },
  { key: 'coverage', name: 'Coverage', lines: ['Coverage'],
    color: '#FDCD02', bands: ['#FFF7DD', '#FFEEAC', '#FEE683', '#FEDD59'],
    dimensions: [
      dim('targetPopulation', 'Coverage of target population', 22, ['Coverage', 'of target', 'population']),
      dim('representativeness', 'Population representativeness', 31, ['Population', 'representativeness'])] },
  { key: 'documentation', name: 'Data documentation', lines: ['Data', 'documentation'],
    color: '#3F3F3E', bands: ['#DEDEDE', '#BDBDBD', '#9B9C9B', '#7A7B7A'],
    dimensions: [dim('compliance', 'Compliance', 27), dim('dataSource', 'Data source', 28, ['Data', 'source']), dim('metadata', 'Metadata', 30)] },
  { key: 'technical', name: 'Technical quality', lines: ['Technical', 'quality'],
    color: '#F08F20', bands: ['#FDEBDB', '#FAD7AF', '#F8C383', '#F5AF59'],
    dimensions: [dim('precision', 'Precision', 21), dim('validity', 'Validity', 29), dim('completeness', 'Completeness', 32),
      dim('coherence', 'Coherence', 32), dim('consistency', 'Consistency', 36), dim('accuracy', 'Accuracy', 36)] },
];

export interface DqulScores { categories: Record<CategoryKey, number>; total: number }
export interface DqulState {
  dimensions: Record<string, number>;
  method: ScoreMethod;
  /** Category and total scores calculated elsewhere; used when method is 'manual'. */
  manual: DqulScores;
  modificationLevel: string; maturityLevel: string;
  datasetId: string; date: string; version: string;
}

/** Invented example values. */
export const SAMPLE_STATE: DqulState = {
  dimensions: { accessibility: 82, targetPopulation: 74, representativeness: 58, compliance: 90, dataSource: 70, metadata: 45,
    precision: 66, validity: 88, completeness: 71, coherence: 48, consistency: 79, accuracy: 84 },
  method: 'categories',
  manual: { categories: { access: 82, coverage: 66, documentation: 68, technical: 73 }, total: 72 },
  modificationLevel: 'X', maturityLevel: 'Y', datasetId: 'EXAMPLE-001', date: '2026-12-08', version: '1.0',
};

const mean = (n: number[]) => n.reduce((a, b) => a + b, 0) / n.length;
export const clampScore = (n: number) => (Number.isFinite(n) ? Math.min(100, Math.max(0, n)) : 0);

/** PROVISIONAL simple means. Replace with the Annex II formulae. */
export function estimateScores(dimensions: Record<string, number>, method: 'categories' | 'dimensions'): DqulScores {
  const categories = {} as Record<CategoryKey, number>;
  for (const c of CATEGORIES) categories[c.key] = mean(c.dimensions.map((d) => clampScore(dimensions[d.key])));
  const total = method === 'categories'
    ? mean(CATEGORIES.map((c) => categories[c.key]))
    : mean(CATEGORIES.flatMap((c) => c.dimensions.map((d) => clampScore(dimensions[d.key]))));
  return { categories, total };
}
export const getScores = (s: DqulState): DqulScores => (s.method === 'manual' ? s.manual : estimateScores(s.dimensions, s.method));

/** Annex III Table 1, on the unrounded total. */
export const starRating = (t: number) => (t <= 25 ? 1 : t <= 45 ? 2 : t <= 60 ? 3 : t <= 80 ? 4 : 5);
/** Annex III Table 2. The draft's bounds meet at 25/50/75; the lower band is taken there. */
export const bandIndex = (s: number) => (s <= 25 ? 0 : s <= 50 ? 1 : s <= 75 ? 2 : 3);
/** Annex III: below .5 rounds down, otherwise up. Display only. */
export const displayPct = (n: number) => `${Math.floor(n + 0.5)}%`;

export function toJson(s: DqulState) {
  const scores = getScores(s);
  return JSON.stringify({
    status: 'simulation',
    basis: 'Draft implementing act under Article 78 EHDS, Ares(2026)11261333',
    scoring: s.method === 'manual' ? 'user-supplied category and total scores' : `provisional mean of ${s.method}; not Annex II`,
    datasetId: s.datasetId, assessmentDate: s.date, labelVersion: s.version,
    totalScore: scores.total, stars: starRating(scores.total),
    modificationLevel: s.modificationLevel, maturityLevel: s.maturityLevel,
    categories: CATEGORIES.map((c) => ({ key: c.key, name: c.name, score: scores.categories[c.key],
      dimensions: c.dimensions.map((d) => ({ key: d.key, name: d.name, score: s.dimensions[d.key] })) })),
  }, null, 2);
}

const esc = (t: string) => t.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const CX = 400, CY = 425;
const pt = (r: number, deg: number) => {
  const a = (deg * Math.PI) / 180;
  return `${(CX + r * Math.cos(a)).toFixed(1)} ${(CY + r * Math.sin(a)).toFixed(1)}`;
};
const arc = (r0: number, r1: number, a: number, b: number) => {
  const big = b - a > 180 ? 1 : 0;
  return `M${pt(r1, a)}A${r1} ${r1} 0 ${big} 1 ${pt(r1, b)}L${pt(r0, b)}A${r0} ${r0} 0 ${big} 0 ${pt(r0, a)}Z`;
};
function inkOn(hex: string) {
  const l = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * l[0] + 0.7152 * l[1] + 0.0722 * l[2] > 0.179 ? '#111111' : '#FFFFFF';
}
function textBlock(lines: string[], r: number, deg: number, size: number, fill: string) {
  const [x, y] = pt(r, deg).split(' ').map(Number);
  const lh = size * 1.15;
  return `<text text-anchor="middle" font-size="${size}" fill="${fill}" pointer-events="none">${lines.map((t, i) =>
    `<tspan x="${x}" y="${(y + (i - (lines.length - 1) / 2) * lh + size * 0.35).toFixed(1)}"${i === lines.length - 1 ? ' font-weight="700"' : ''}>${esc(t)}</tspan>`).join('')}</text>`;
}
function star(x: number, y: number, r: number, fill: string) {
  const p = Array.from({ length: 10 }, (_, i) => {
    const a = (-90 + i * 36) * Math.PI / 180, q = i % 2 ? r * 0.382 : r;
    return `${(x + q * Math.cos(a)).toFixed(1)},${(y + q * Math.sin(a)).toFixed(1)}`;
  }).join(' ');
  return `<polygon points="${p}" fill="${fill}"/>`;
}

/** Complete standalone SVG. Dimension segments carry data-dim. All user text is escaped. */
export function renderLabelSvg(s: DqulState, selected?: string): string {
  const scores = getScores(s), stars = starRating(scores.total);
  let a = 0, rings = '', highlight = '';
  for (const c of CATEGORIES) {
    const start = a;
    for (const d of c.dimensions) {
      const v = clampScore(s.dimensions[d.key]), fill = c.bands[bandIndex(v)], mid = a + d.sweep / 2;
      const path = arc(206, 310, a, a + d.sweep);
      rings += `<path d="${path}" fill="${fill}" stroke="#fff" stroke-width="2" data-dim="${d.key}" style="cursor:pointer"><title>${d.name}: ${displayPct(v)}</title></path>`
        + textBlock([...d.lines, displayPct(v)], 258, mid, d.key === 'representativeness' ? 13.5 : d.sweep < 25 ? 14 : 15.5, inkOn(fill));
      if (d.key === selected) highlight = `<path d="${path}" fill="none" stroke="#111" stroke-width="4" pointer-events="none"/>`;
      a += d.sweep;
    }
    rings += `<path d="${arc(102, 206, start, a)}" fill="${c.color}" stroke="#fff" stroke-width="2"><title>${c.name}</title></path>`
      + textBlock([...c.lines, displayPct(scores.categories[c.key])], c.key === 'access' ? 158 : 154, (start + a) / 2, c.key === 'access' ? 12.5 : 17, inkOn(c.color));
  }
  const flag = `<rect x="40" y="26" width="90" height="60" fill="#003399"/>${Array.from({ length: 12 }, (_, i) =>
    star(85 + 20 * Math.sin(i * Math.PI / 6), 56 - 20 * Math.cos(i * Math.PI / 6), 3.6, '#FFCC00')).join('')}`;
  const servers = [0, 1, 2].map((i) => `<rect x="60" y="${762 + i * 18}" width="52" height="14" rx="3"/><circle cx="68" cy="${769 + i * 18}" r="2" fill="#fff"/><circle cx="75" cy="${769 + i * 18}" r="2" fill="#fff"/>`).join('') + '<path d="M86 814v8M58 822h56" stroke="#000" stroke-width="4"/>';
  const clip = '<g fill="none" stroke="#000" stroke-width="3"><rect x="500" y="764" width="46" height="60" rx="4"/><rect x="512" y="757" width="22" height="13" rx="3" fill="#fff"/><path d="M509 782h28M509 791h28M528 810h10"/><circle cx="515" cy="805" r="6"/><path d="M512 811l-2 8M518 811l2 8"/></g>';
  const cut = (t: string, n: number) => esc(t.length > n ? `${t.slice(0, n - 1)}…` : t);
  const date = s.date.split('-').reverse().join('/');
  const summary = `Simulated label. ${stars} of 5 stars, total ${displayPct(scores.total)}. ${CATEGORIES.map((c) => `${c.name} ${displayPct(scores.categories[c.key])}`).join(', ')}.`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 960" width="100%" role="img" aria-label="${summary}" font-family="Inter,Arial,sans-serif"><rect x="1" y="1" width="798" height="958" fill="#fff" stroke="#222" stroke-width="2"/>${flag}<text x="160" y="67" font-size="32" fill="#111">Data Quality and Utility Label</text><g transform="translate(-24 -25.5) scale(1.06)">${rings}${highlight}</g>${[0, 1, 2, 3, 4].slice(0, stars).map((i) => star(400 + (i - (stars - 1) / 2) * 30, 408, 14, '#111')).join('')}<text x="400" y="460" text-anchor="middle" font-size="32" font-weight="700" fill="#111">${displayPct(scores.total)}</text>${servers}<text x="136" y="801" font-size="24" fill="#111">Level ${cut(s.modificationLevel, 12)}</text>${clip}<text x="566" y="801" font-size="24" fill="#111">Level ${cut(s.maturityLevel, 10)}</text><text x="48" y="880" font-size="20" fill="#111">Dataset ID: ${cut(s.datasetId, 32)}</text><rect x="500" y="846" width="252" height="62" fill="none" stroke="#111" stroke-width="2"/><text x="514" y="871" font-size="18" fill="#111">Date: ${cut(date, 14)}</text><text x="514" y="896" font-size="18" fill="#111">Version No: ${cut(s.version, 12)}</text><rect x="1" y="922" width="798" height="37" fill="#111"/><text x="400" y="946" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">SIMULATION based on a draft act. Not an official EU label.</text></svg>`;
}
