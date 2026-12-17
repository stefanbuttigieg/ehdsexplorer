import { requireDefined } from "@/lib/require-defined";
/**
 * EHDS Data Quality and Utility Label (DQUL): data, scoring and SVG rendering.
 * Source: draft implementing act under Art. 78 EHDS, Ares(2026)11261333.
 * Annex I: dimensions, metrics and assessment options. Annex II: weights and formulae.
 * Annex III: stars, colours, rounding and label elements.
 */
export type CategoryKey = 'technical' | 'access' | 'coverage' | 'documentation';

export interface Metric { key: string; name: string; weight: number; options: string[] }
export interface Dimension { key: string; no: number; name: string; lines: string[]; sweep: number; weight: number; metrics: Metric[] }
export interface Category {
  key: CategoryKey; name: string; lines: string[]; color: string;
  bands: [string, string, string, string]; dimensions: Dimension[];
}
export interface LevelDimension { key: string; no: number; name: string; options: string[] }

const m = (key: string, name: string, options: string[], weight = 100): Metric => ({ key, name, weight, options });
const dim = (key: string, no: number, name: string, sweep: number, weight: number, metrics: Metric[], lines = [name]): Dimension =>
  ({ key, no, name, sweep, weight, metrics, lines });
const report = (none: string, some: string, all: string) => [none, some, all];

/** Clockwise from 3 o'clock. Sweeps approximate the Annex III figure; weights are Annex II Table 1. */
export const CATEGORIES: Category[] = [
  { key: 'access', name: 'Information on access and provision', lines: ['Information', 'on access', 'and provision'],
    color: '#004190', bands: ['#D1DDEC', '#A4BCD9', '#769BC5', '#4879B2'],
    dimensions: [dim('accessibility', 12, 'Data accessibility', 36, 9, [m('accessibility', 'Time to provide data after a data permit is issued', ['More than 3 months', '1 to 3 months', 'Less than 1 month'])], ['Data', 'accessibility'])] },
  { key: 'coverage', name: 'Coverage', lines: ['Coverage'],
    color: '#FDCD02', bands: ['#FFF7DD', '#FFEEAC', '#FEE683', '#FEDD59'],
    dimensions: [
      dim('targetPopulation', 11, 'Coverage of target population', 22, 6, [m('targetPopulation', 'Share of the target population represented in the dataset',
        ['Below 40 %: limited coverage', '40 to below 80 %: good coverage', '80 to below 90 %: very good coverage', '90 to 100 %: near-universal or universal coverage'])], ['Coverage', 'of target', 'population']),
      dim('representativeness', 10, 'Population representativeness', 31, 7, [m('representativeness', 'How closely the observed population matches the defined target population',
        ['No sampling information', 'Sampling information available but does not show representativeness', 'Sampling information shows representativeness', 'Sampling information shows the dataset contains the entire target population'])], ['Population', 'representativeness'])] },
  { key: 'documentation', name: 'Data documentation', lines: ['Data', 'documentation'],
    color: '#3F3F3E', bands: ['#DEDEDE', '#BDBDBD', '#9B9C9B', '#7A7B7A'],
    dimensions: [
      dim('compliance', 2, 'Compliance', 27, 8, [m('compliance', 'Documentation of compliance with ethical standards, protocols or regulatory frameworks',
        ['No documentation', 'Applicable standards documented, but not deviations or compliance', 'Applicable standards and deviations or compliance documented'])]),
      dim('dataSource', 3, 'Data source', 28, 8, [
        m('source', 'Is the source of the dataset documented?', ['No', 'Yes'], 50),
        m('processes', 'Are the processes and operations on the data documented?',
          ['No documentation', 'Some documentation, not structured or standard-compliant', 'Full, structured, machine-readable provenance documentation'], 50)], ['Data', 'source']),
      dim('metadata', 1, 'Metadata', 30, 8, [
        m('metadata', 'Standardised metadata describing the dataset (HealthDCAT-AP)', ['Mandatory level', 'Mandatory and recommended level', 'Mandatory, recommended and optional level'], 40),
        m('dictionary', 'Data dictionary at variable level', ['No data dictionary', 'Partial data dictionary', 'Complete data dictionary'], 60)])] },
  { key: 'technical', name: 'Technical quality', lines: ['Technical', 'quality'],
    color: '#F08F20', bands: ['#FDEBDB', '#FAD7AF', '#F8C383', '#F5AF59'],
    dimensions: [
      dim('precision', 5, 'Precision', 21, 6, [m('precision', 'Availability of a precision report', report('Not documented', 'Some variables documented', 'All variables documented'))]),
      dim('validity', 8, 'Validity', 29, 8, [m('validity', 'Conformity report for the data model', report('No report', 'Report for some variables', 'Report for all variables'))]),
      dim('completeness', 9, 'Completeness', 32, 10, [m('completeness', 'Availability of a completeness report', report('No report', 'Some variables analysed', 'All variables analysed'))]),
      dim('coherence', 6, 'Coherence', 32, 10, [m('coherence', 'Availability of a coherence report', report('No report', 'Some entities, attributes and relations', 'All entities, attributes and relations'))]),
      dim('consistency', 7, 'Consistency', 36, 10, [m('consistency', 'Availability of a consistency report', report('Not documented', 'Some variables documented', 'All variables documented'))]),
      dim('accuracy', 4, 'Accuracy', 36, 10, [m('accuracy', 'Availability of an accuracy report', report('No report', 'Report on efforts to ensure accuracy', 'Report with statistical information on accuracy'))])] },
];

/** Annex I dimensions 13 to 15, levels 0 to 3. */
export const MATURITY_DIMENSIONS: LevelDimension[] = [
  { key: 'collection', no: 13, name: 'Data collection processes', options: ['No processes', 'Ad hoc processes', 'Documented processes', 'Documented, automated and continuously improved'] },
  { key: 'management', no: 14, name: 'Data management processes', options: ['No data management plan', 'Documented plan available', 'Compliance with the plan demonstrated', 'Externally verified compliance'] },
  { key: 'infrastructure', no: 15, name: 'Data management infrastructure', options: ['None available', 'Emerging, some validation', 'Defined and confirmed', 'Automated, verified and validated'] },
];
/** Annex I dimensions 16 and 17, levels 0 to 3. */
export const MODIFICATION_DIMENSIONS: LevelDimension[] = [
  { key: 'improvement', no: 16, name: 'Data improvement', options: ['No improvement', 'Some techniques, not properly documented', 'Well-defined, documented techniques', 'Comprehensive techniques incl. mapping to a common data model'] },
  { key: 'enrichment', no: 17, name: 'Data enrichment', options: ['No enrichment', 'Additional derived fields', 'Derived fields and linked other sources', 'As before, using a peer-reviewed algorithm'] },
];

export interface DqulScores { categories: Record<CategoryKey, number>; dimensions: Record<string, number>; total: number }
export interface DqulState {
  /** Chosen option index per metric (`dimension.metric`) and per level dimension. */
  answers: Record<string, number>;
  datasetId: string; date: string; version: string;
}

export const metricId = (d: Dimension, mt: Metric) => `${d.key}.${mt.key}`;

/** Invented example answers. */
export const SAMPLE_STATE: DqulState = {
  answers: {
    'accessibility.accessibility': 2, 'targetPopulation.targetPopulation': 2, 'representativeness.representativeness': 1,
    'compliance.compliance': 2, 'dataSource.source': 1, 'dataSource.processes': 1, 'metadata.metadata': 0, 'metadata.dictionary': 1,
    'precision.precision': 1, 'validity.validity': 2, 'completeness.completeness': 1, 'coherence.coherence': 1,
    'consistency.consistency': 2, 'accuracy.accuracy': 2,
    collection: 2, management: 1, infrastructure: 2, improvement: 2, enrichment: 1,
  },
  datasetId: 'EXAMPLE-001', date: '2026-12-08', version: '1.0',
};

const pick = (a: Record<string, number>, key: string, max: number) => {
  const v = Math.round(Number(a[key]));
  return Number.isFinite(v) ? Math.min(max, Math.max(0, v)) : 0;
};

/**
 * Annex II A: Total = Σ_i (Σ_j O_ij/(K_ij−1) · W_ij/100) · W_i/100, as 0–100 %.
 * Category scores (not defined in the draft) are the sum of their dimensions' contributions to the total,
 * so the four inner-ring values add up to the total score.
 */
export function computeScores(answers: Record<string, number>): DqulScores {
  const dimensions: Record<string, number> = {};
  const categories = {} as Record<CategoryKey, number>;
  let total = 0;
  for (const c of CATEGORIES) {
    let sum = 0;
    for (const d of c.dimensions) {
      const score = d.metrics.reduce((n, mt) => n + (pick(answers, metricId(d, mt), mt.options.length - 1) / (mt.options.length - 1)) * (mt.weight / 100), 0);
      dimensions[d.key] = score * 100;
      total += score * d.weight;
      sum += score * d.weight;
    }
    categories[c.key] = sum;
  }
  return { categories, dimensions, total };
}

/** Annex II B: mean of levels, rounded half up. */
export const computeLevel = (answers: Record<string, number>, dims: LevelDimension[]) =>
  Math.floor(dims.reduce((n, d) => n + pick(answers, d.key, d.options.length - 1), 0) / dims.length + 0.5);

export const getScores = (s: DqulState) => computeScores(s.answers);
export const clampScore = (n: number) => (Number.isFinite(n) ? Math.min(100, Math.max(0, n)) : 0);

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
    scoring: 'Annex II formulae',
    datasetId: s.datasetId, assessmentDate: s.date, labelVersion: s.version,
    totalScore: scores.total, stars: starRating(scores.total),
    modificationLevel: computeLevel(s.answers, MODIFICATION_DIMENSIONS), maturityLevel: computeLevel(s.answers, MATURITY_DIMENSIONS),
    categories: CATEGORIES.map((c) => ({ key: c.key, name: c.name, score: scores.categories[c.key],
      dimensions: c.dimensions.map((d) => ({ key: d.key, no: d.no, name: d.name, weight: d.weight, score: scores.dimensions[d.key],
        metrics: d.metrics.map((mt) => ({ name: mt.name, weight: mt.weight, option: pick(s.answers, metricId(d, mt), mt.options.length - 1) })) })) })),
    levels: [...MATURITY_DIMENSIONS, ...MODIFICATION_DIMENSIONS].map((d) => ({ no: d.no, name: d.name, level: pick(s.answers, d.key, 3) })),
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
  return 0.2126 * requireDefined(l[0]) + 0.7152 * requireDefined(l[1]) + 0.0722 * requireDefined(l[2]) > 0.179 ? '#111111' : '#FFFFFF';
}
function textBlock(lines: string[], r: number, deg: number, size: number, fill: string) {
  const [x, y] = pt(r, deg).split(' ').map(Number);
  const lh = size * 1.15;
  return `<text text-anchor="middle" font-size="${size}" fill="${fill}" pointer-events="none">${lines.map((t, i) =>
    `<tspan x="${x}" y="${((y ?? 0) + (i - (lines.length - 1) / 2) * lh + size * 0.35).toFixed(1)}"${i === lines.length - 1 ? ' font-weight="700"' : ''}>${esc(t)}</tspan>`).join('')}</text>`;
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
      const v = clampScore(requireDefined(scores.dimensions[d.key])), fill = c.bands[bandIndex(v)], mid = a + d.sweep / 2;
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
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 960" width="100%" role="img" aria-label="${summary}" font-family="Inter,Arial,sans-serif"><rect x="1" y="1" width="798" height="958" fill="#fff" stroke="#222" stroke-width="2"/>${flag}<text x="160" y="67" font-size="32" fill="#111">Data Quality and Utility Label</text><g transform="translate(-24 -25.5) scale(1.06)">${rings}${highlight}</g>${[0, 1, 2, 3, 4].slice(0, stars).map((i) => star(400 + (i - (stars - 1) / 2) * 30, 408, 14, '#111')).join('')}<text x="400" y="460" text-anchor="middle" font-size="32" font-weight="700" fill="#111">${displayPct(scores.total)}</text>${servers}<text x="136" y="801" font-size="24" fill="#111">Level ${computeLevel(s.answers, MODIFICATION_DIMENSIONS)}</text>${clip}<text x="566" y="801" font-size="24" fill="#111">Level ${computeLevel(s.answers, MATURITY_DIMENSIONS)}</text><text x="48" y="880" font-size="20" fill="#111">Dataset ID: ${cut(s.datasetId, 32)}</text><rect x="500" y="846" width="252" height="62" fill="none" stroke="#111" stroke-width="2"/><text x="514" y="871" font-size="18" fill="#111">Date: ${cut(date, 14)}</text><text x="514" y="896" font-size="18" fill="#111">Version No: ${cut(s.version, 12)}</text><rect x="1" y="922" width="798" height="37" fill="#111"/><text x="400" y="946" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">SIMULATION based on a draft act. Not an official EU label.</text></svg>`;
}
