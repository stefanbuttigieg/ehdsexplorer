/**
 * Detects implementing act text that uses rich formatting: images,
 * Markdown tables or LaTeX equations ($$…$$ or $…$).
 * Plain legal text keeps its original plain-text rendering.
 */
export function hasRichLegalContent(content: string | null | undefined): boolean {
  if (!content) return false;
  if (/!\[[^\]]*\]\([^)]+\)/.test(content)) return true; // image
  if (/\$\$[\s\S]+?\$\$/.test(content)) return true; // display math
  if (/(^|[^\\$])\$[^\s$][^$\n]*?[^\s\\$]\$(?!\d)/.test(content)) return true; // inline math
  if (/^\s*\|.*\|\s*\n\s*\|\s*:?-{3,}/m.test(content)) return true; // table
  return false;
}
