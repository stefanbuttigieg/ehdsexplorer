import raw from "@/data/regulation.json";

export type Article = {
  n: number;
  title: string;
  chapter: number;
  section: number | null;
  key: boolean;
  text: string;
};
export type Chapter = { n: number; title: string };
export type Section = { id: number; chapter: number; n: number; title: string };

const data = raw as { chapters: Chapter[]; sections: Section[]; articles: Article[] };

// Words the Official Journal's capitals hide: kept as written when a heading is set in sentence case.
const KEEP = ["EHR", "European", "Union", "Member", "States"];

/** "PRIMARY USE" as "Primary use"; headings already in sentence case pass through. */
export function sentenceCase(title: string): string {
  if (title !== title.toUpperCase()) return title;
  const lower = title.toLowerCase();
  const first = lower.charAt(0).toUpperCase() + lower.slice(1);
  return KEEP.reduce((text, word) => text.replace(new RegExp(`\\b${word}\\b`, "gi"), word), first);
}

const NUMERALS: [number, string][] = [
  [10, "X"],
  [9, "IX"],
  [5, "V"],
  [4, "IV"],
  [1, "I"],
];

/** Chapter numbers as the Regulation prints them. */
export function roman(n: number): string {
  let rest = n;
  let out = "";
  for (const [value, numeral] of NUMERALS) {
    while (rest >= value) {
      out += numeral;
      rest -= value;
    }
  }
  return out;
}

export const chapters: Chapter[] = data.chapters.map((c) => ({ n: c.n, title: sentenceCase(c.title) }));
export const articles: Article[] = data.articles;
export const keyArticles: Article[] = articles.filter((a) => a.key);

const byNumber = new Map(articles.map((a) => [a.n, a]));
const sectionById = new Map(data.sections.map((s) => [s.id, s]));

export function getArticle(n: number): Article | undefined {
  return byNumber.get(n);
}

export function getChapter(n: number): Chapter | undefined {
  return chapters.find((c) => c.n === n);
}

export function getSection(id: number | null): Section | undefined {
  return id === null ? undefined : sectionById.get(id);
}

export function articlesInChapter(chapter: number): Article[] {
  return articles.filter((a) => a.chapter === chapter);
}

export type ArticleGroup = { title: string; data: Article[] };

/** A chapter's articles under its section headings, in the Regulation's order. */
export function chapterGroups(chapter: number): ArticleGroup[] {
  const groups: ArticleGroup[] = [];
  let current: number | null | undefined;
  for (const article of articlesInChapter(chapter)) {
    if (article.section !== current || groups.length === 0) {
      current = article.section;
      const section = getSection(article.section);
      groups.push({ title: section ? `Section ${section.n}: ${section.title}` : "", data: [] });
    }
    groups[groups.length - 1]?.data.push(article);
  }
  return groups;
}

/** Where an article sits, as the Regulation names it: "Chapter IV, Section 2". */
export function placeOf(article: Article): string {
  const section = getSection(article.section);
  return `Chapter ${roman(article.chapter)}${section ? `, Section ${section.n}` : ""}`;
}

export type SearchHit = { article: Article; snippet?: string };

function snippetAround(text: string, index: number, length: number): string {
  const start = Math.max(0, index - 50);
  const end = Math.min(text.length, index + length + 90);
  const body = text.slice(start, end).replace(/\s+/g, " ").trim();
  return `${start > 0 ? "…" : ""}${body}${end < text.length ? "…" : ""}`;
}

/** An article number first, then titles, then wording. Takes "33", "art. 33", "Article 33" or any words. */
export function searchArticles(query: string, limit = 40): SearchHit[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const numbered = /^(?:art(?:icle)?\.?\s*)?(\d{1,3})$/.exec(q);
  if (numbered) {
    const article = getArticle(Number(numbered[1]));
    return article ? [{ article }] : [];
  }
  const inTitle: SearchHit[] = [];
  const inText: SearchHit[] = [];
  for (const article of articles) {
    if (article.title.toLowerCase().includes(q)) {
      inTitle.push({ article });
      continue;
    }
    const at = article.text.toLowerCase().indexOf(q);
    if (at >= 0) inText.push({ article, snippet: snippetAround(article.text, at, q.length) });
  }
  return [...inTitle, ...inText].slice(0, limit);
}

/** The article after this one, across chapter boundaries. */
export function nextArticle(n: number): Article | undefined {
  return getArticle(n + 1);
}
