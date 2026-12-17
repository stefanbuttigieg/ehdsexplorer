import { requireDefined } from "@/lib/require-defined";
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

// === Types ===
export interface ParsedArticle {
  articleNumber: number;
  title: string;
  content: string;
  chapterNumber?: (number) | undefined;
}

export interface ParsedRecital {
  recitalNumber: number;
  content: string;
}

export interface ParsedDefinition {
  definitionNumber: number;
  term: string;
  definition: string;
}

export interface ParsedAnnex {
  annexNumber: number;
  romanNumeral: string;
  title: string;
  content: string;
}

export interface ParsedFootnote {
  marker: string;
  content: string;
}

export interface ParsedContent {
  articles: ParsedArticle[];
  recitals: ParsedRecital[];
  definitions: ParsedDefinition[];
  annexes: ParsedAnnex[];
  footnotes: ParsedFootnote[];
  detectedLanguage: string;
}

export interface PatternConfig {
  recitalTablePattern?: (string) | undefined;
  articleHeaderPattern?: (string) | undefined;
  recitalMarkerPattern?: (string) | undefined;
  footnotePattern?: (string) | undefined;
  adoptionMarker?: (string) | undefined;
  annexPattern?: (string) | undefined;
}

// === Language-specific patterns ===
const ARTICLE_PATTERNS: Record<string, RegExp> = {
  en: /^Article\s+(\d+)/i,
  de: /^Artikel\s+(\d+)/i,
  fr: /^Article\s+(\d+)/i,
  es: /^Artículo\s+(\d+)/i,
  it: /^Articolo\s+(\d+)/i,
  pt: /^Artigo\s+(\d+)/i,
  nl: /^Artikel\s+(\d+)/i,
  pl: /^Artykuł\s+(\d+)/i,
  cs: /^Článek\s+(\d+)/i,
  sk: /^Článok\s+(\d+)/i,
  hu: /^(\d+)\.\s*cikk/i,
  ro: /^Articolul\s+(\d+)/i,
  bg: /^Член\s+(\d+)/i,
  el: /^Άρθρο\s+(\d+)/i,
  sv: /^Artikel\s+(\d+)/i,
  da: /^Artikel\s+(\d+)/i,
  fi: /^(\d+)\s*artikla/i,
  et: /^Artikkel\s+(\d+)/i,
  lv: /^(\d+)\.\s*pants/i,
  lt: /^(\d+)\s*straipsnis/i,
  sl: /^Člen\s+(\d+)/i,
  hr: /^Članak\s+(\d+)/i,
  mt: /^Artikolu\s+(\d+)/i,
  ga: /^Airteagal\s+(\d+)/i,
};

const CHAPTER_PATTERNS: Record<string, RegExp> = {
  en: /^CHAPTER\s+([IVXLCDM\d]+)/i,
  de: /^KAPITEL\s+([IVXLCDM\d]+)/i,
  fr: /^CHAPITRE\s+([IVXLCDM\d]+)/i,
  es: /^CAPÍTULO\s+([IVXLCDM\d]+)/i,
  it: /^CAPO\s+([IVXLCDM\d]+)/i,
  pt: /^CAPÍTULO\s+([IVXLCDM\d]+)/i,
  nl: /^HOOFDSTUK\s+([IVXLCDM\d]+)/i,
  pl: /^ROZDZIAŁ\s+([IVXLCDM\d]+)/i,
  cs: /^KAPITOLA\s+([IVXLCDM\d]+)/i,
  sk: /^KAPITOLA\s+([IVXLCDM\d]+)/i,
  hu: /^([IVXLCDM\d]+)\.\s*FEJEZET/i,
  ro: /^CAPITOLUL\s+([IVXLCDM\d]+)/i,
  bg: /^ГЛАВА\s+([IVXLCDM\d]+)/i,
  el: /^ΚΕΦΑΛΑΙΟ\s+([IVXLCDM\d]+)/i,
  sv: /^KAPITEL\s+([IVXLCDM\d]+)/i,
  da: /^KAPITEL\s+([IVXLCDM\d]+)/i,
  fi: /^([IVXLCDM\d]+)\s*LUKU/i,
  et: /^([IVXLCDM\d]+)\s*PEATÜKK/i,
  lv: /^([IVXLCDM\d]+)\s*NODAĻA/i,
  lt: /^([IVXLCDM\d]+)\s*SKYRIUS/i,
  sl: /^POGLAVJE\s+([IVXLCDM\d]+)/i,
  hr: /^POGLAVLJE\s+([IVXLCDM\d]+)/i,
  mt: /^KAPITOLU\s+([IVXLCDM\d]+)/i,
  ga: /^CAIBIDIL\s+([IVXLCDM\d]+)/i,
};

const ANNEX_PATTERNS: Record<string, RegExp> = {
  en: /^ANNEX\s+([IVXLCDM]+)/i,
  de: /^ANHANG\s+([IVXLCDM]+)/i,
  fr: /^ANNEXE\s+([IVXLCDM]+)/i,
  es: /^ANEXO\s+([IVXLCDM]+)/i,
  it: /^ALLEGATO\s+([IVXLCDM]+)/i,
  pt: /^ANEXO\s+([IVXLCDM]+)/i,
  nl: /^BIJLAGE\s+([IVXLCDM]+)/i,
  pl: /^ZAŁĄCZNIK\s+([IVXLCDM]+)/i,
  cs: /^PŘÍLOHA\s+([IVXLCDM]+)/i,
  sk: /^PRÍLOHA\s+([IVXLCDM]+)/i,
  hu: /^([IVXLCDM]+)\.\s*MELLÉKLET/i,
  ro: /^ANEXA\s+([IVXLCDM]+)/i,
  bg: /^ПРИЛОЖЕНИЕ\s+([IVXLCDM]+)/i,
  el: /^ΠΑΡΑΡΤΗΜΑ\s+([IVXLCDM]+)/i,
  sv: /^BILAGA\s+([IVXLCDM]+)/i,
  da: /^BILAG\s+([IVXLCDM]+)/i,
  fi: /^LIITE\s+([IVXLCDM]+)/i,
  et: /^LISA\s+([IVXLCDM]+)/i,
  lv: /^([IVXLCDM]+)\.\s*PIELIKUMS/i,
  lt: /^([IVXLCDM]+)\s*PRIEDAS/i,
  sl: /^PRILOGA\s+([IVXLCDM]+)/i,
  hr: /^PRILOG\s+([IVXLCDM]+)/i,
  mt: /^ANNESS\s+([IVXLCDM]+)/i,
  ga: /^IARSCRÍBHINN\s+([IVXLCDM]+)/i,
};

const ADOPTION_MARKERS: RegExp[] = [
  /HAS ADOPTED THIS REGULATION/i,
  /HAT FOLGENDE VERORDNUNG ERLASSEN/i,
  /A ADOPTÉ LE PRÉSENT RÈGLEMENT/i,
  /HA ADOPTADO EL PRESENTE REGLAMENTO/i,
  /HA ADOTTATO IL PRESENTE REGOLAMENTO/i,
  /ADOTOU O PRESENTE REGULAMENTO/i,
  /HEEFT DE VOLGENDE VERORDENING VASTGESTELD/i,
  /PRZYJMUJE NINIEJSZE ROZPORZĄDZENIE/i,
  /PŘIJALA TOTO NAŘÍZENÍ/i,
  /PRIJALA TOTO NARIADENIE/i,
  /ELFOGADTA EZT A RENDELETET/i,
  /ADOPTĂ PREZENTUL REGULAMENT/i,
  /ПРИЕ НАСТОЯЩИЯ РЕГЛАМЕНТ/i,
  /ΕΞΕΔΩΣΕ ΤΟΝ ΠΑΡΟΝΤΑ ΚΑΝΟΝΙΣΜΟ/i,
  /HAR ANTAGIT DENNA FÖRORDNING/i,
  /HAR VEDTAGET DENNE FORORDNING/i,
  /ON ANTANUT TÄMÄN ASETUKSEN/i,
  /ON VASTU VÕTNUD KÄESOLEVA MÄÄRUSE/i,
  /IR PIEŅĒMUSI ŠO REGULU/i,
  /PRIĖMĖ ŠĮ REGLAMENTĄ/i,
  /JE SPREJELA NASLEDNJO UREDBO/i,
  /DONIJELI SU OVU UREDBU/i,
  /ADOTTAW DAN IR-REGOLAMENT/i,
  /TAR GHLAC AN RIALACHÁN SEO/i,
];

// === Helper functions ===
function romanToNumber(roman: string): number {
  // Handle Arabic numerals directly
  if (/^\d+$/.test(roman.trim())) {
    return parseInt(roman.trim(), 10);
  }
  const romanMap: Record<string, number> = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
  let result = 0;
  const upper = roman.toUpperCase();
  for (let i = 0; i < upper.length; i++) {
    const current = romanMap[requireDefined(upper[i])] || 0;
    const next = romanMap[requireDefined(upper[i + 1])] || 0;
    result += current < next ? -current : current;
  }
  return result;
}

// === Content Analysis - detects structure before parsing ===
export interface StructureAnalysis {
  hasMarkdownTables: boolean;
  tableFormat: 'two-column' | 'single-column' | 'none';
  recitalCount: number;
  articleCount: number;
  footnoteFormat: 'eurlex-link' | 'numbered-paren' | 'caret' | 'none';
  adoptionLineIndex: number;
  firstArticleIndex: number;
  firstAnnexIndex: number;
  detectedLanguage: string;
  sampleRecitals: Array<{ num: number; sample: string }>;
  sampleFootnotes: Array<{ marker: string; sample: string }>;
}

export function analyzeStructure(text: string): StructureAnalysis {
  const lines = text.split('\n');
  
  // Check for markdown tables
  const hasMarkdownTables = /^\|.*\|$/m.test(text);
  
  // Detect table format
  let tableFormat: 'two-column' | 'single-column' | 'none' = 'none';
  if (hasMarkdownTables) {
    const twoColumnRecital = /^\|\s*\((\d+)\)\s*\|/m.test(text);
    tableFormat = twoColumnRecital ? 'two-column' : 'single-column';
  }
  
  // Count recitals using different patterns
  const recitalMatches = text.match(/^\s*\((\d+)\)\s+/gm) || [];
  const tableRecitalMatches = text.match(/^\|\s*\((\d+)\)\s*\|/gm) || [];
  const recitalCount = Math.max(recitalMatches.length, tableRecitalMatches.length);
  
  // Count articles - match standalone article headings only (not inline references like "Article 23(4) of...")
  // Also handle markdown-formatted headings like "### Article 1" or "*Article 3*"
  const articleLines = text.split('\n').filter(l => {
    // Strip markdown heading markers and emphasis before matching
    let trimmed = l.trim()
      .replace(/^#{1,6}\s+/, '')
      .replace(/^\*{1,2}/, '')
      .replace(/\*{1,2}$/, '')
      .trim();
    const artMatch = /^(?:Article|Artikel|Artículo|Articolo|Artigo|Artykuł|Článek|Článok|Članak|Articolul|Член|Άρθρο|Artikkel|Airteagal|Artikolu|Člen)\s+(\d+)/i.exec(trimmed);
    if (!artMatch) return false;
    const after = trimmed.slice(artMatch[0].length).trim();
    // Reject inline references: "(4) of Regulation", "of Regulation", etc.
    if (/^\(\d+\)/.test(after)) return false;
    if (after.length > 50 && /\b(of|Regulation|Directive|Decision|referred|paragraph|pursuant)\b/i.test(after)) return false;
    return true;
  });
  const numberFirstMatches = text.match(/(?:^|\n)\s*\d+\.\s*(?:cikk|artikla|pants|straipsnis)\b/gi) || [];
  const articleCount = articleLines.length + numberFirstMatches.length;
  
  // Detect footnote format
  let footnoteFormat: 'eurlex-link' | 'numbered-paren' | 'caret' | 'none' = 'none';
  if (/\[\(\d+\)\]\([^)]*#ntr/.test(text)) {
    footnoteFormat = 'eurlex-link';
  } else if (/\[\^\d+\]/.test(text)) {
    footnoteFormat = 'caret';
  } else if (/\(\d+\)\s+OJ\s/i.test(text)) {
    footnoteFormat = 'numbered-paren';
  }
  
  // Find key boundaries
  let adoptionLineIndex = -1;
  let firstArticleIndex = -1;
  let firstAnnexIndex = -1;
  
  for (let i = 0; i < lines.length; i++) {
    const line = requireDefined(lines[i]).trim();
    
    if (adoptionLineIndex === -1) {
      for (const marker of ADOPTION_MARKERS) {
        if (marker.test(line)) {
          adoptionLineIndex = i;
          break;
        }
      }
    }
    
    if (firstArticleIndex === -1) {
      for (const pattern of Object.values(ARTICLE_PATTERNS)) {
        if (pattern.test(line)) {
          firstArticleIndex = i;
          break;
        }
      }
    }
    
    if (firstAnnexIndex === -1) {
      for (const pattern of Object.values(ANNEX_PATTERNS)) {
        if (pattern.test(line)) {
          firstAnnexIndex = i;
          break;
        }
      }
    }
  }
  
  // Detect language - scan a wider range to handle HTML-heavy content
  // Count matches per language to pick the one with most article headers
  let detectedLanguage = 'unknown';
  const scanLimit = Math.min(lines.length, 2000);
  const langHits: Record<string, number> = {};
  for (const [lang, pattern] of Object.entries(ARTICLE_PATTERNS)) {
    let count = 0;
    for (let i = 0; i < scanLimit; i++) {
      if (pattern.test(requireDefined(lines[i]).trim())) {
        count++;
      }
    }
    if (count > 0) langHits[lang] = count;
  }
  // Pick language with most hits; in case of tie, prefer specific over generic
  if (Object.keys(langHits).length > 0) {
    const sorted = Object.entries(langHits).sort((a, b) => b[1] - a[1]);
    detectedLanguage = requireDefined(sorted[0])[0];
  }
  
  // Sample recitals for preview
  const sampleRecitals: Array<{ num: number; sample: string }> = [];
  if (tableFormat === 'two-column') {
    const matches = text.matchAll(/^\|\s*\((\d+)\)\s*\|\s*(.+?)\s*\|$/gm);
    for (const m of Array.from(matches).slice(0, 3)) {
      sampleRecitals.push({ num: parseInt(requireDefined(m[1])), sample: requireDefined(m[2]).slice(0, 100) });
    }
  } else {
    const matches = text.matchAll(/^\s*\((\d+)\)\s+(.+)/gm);
    for (const m of Array.from(matches).slice(0, 3)) {
      sampleRecitals.push({ num: parseInt(requireDefined(m[1])), sample: requireDefined(m[2]).slice(0, 100) });
    }
  }
  
  // Sample footnotes
  const sampleFootnotes: Array<{ marker: string; sample: string }> = [];
  if (footnoteFormat === 'numbered-paren') {
    const matches = text.matchAll(/^\((\d+)\)\s+(OJ\s.{0,50})/gm);
    for (const m of Array.from(matches).slice(0, 3)) {
      sampleFootnotes.push({ marker: requireDefined(m[1]), sample: requireDefined(m[2]) });
    }
  }
  
  return {
    hasMarkdownTables,
    tableFormat,
    recitalCount,
    articleCount,
    footnoteFormat,
    adoptionLineIndex,
    firstArticleIndex,
    firstAnnexIndex,
    detectedLanguage,
    sampleRecitals,
    sampleFootnotes,
  };
}

// === Adaptive Preprocessing ===
export function adaptivePreprocess(text: string, analysis: StructureAnalysis): string {
  // Step 0: Normalize non-breaking spaces and other Unicode whitespace to regular spaces
  let processed = text.replace(/[\u00A0\u2007\u202F\u2060]/g, ' ');
  
  // Step 1: Handle markdown tables based on detected format
  if (analysis.tableFormat === 'two-column') {
    // EUR-Lex table format for recitals: | (1) | content |
    processed = processed.replace(/^\|\s*\((\d+)\)\s*\|\s*(.+?)\s*\|$/gm, '\n($1) $2');
    
    // Also handle continued content in tables (no number in first cell)
    processed = processed.replace(/^\|\s*\|\s*(.+?)\s*\|$/gm, ' $1');
  }
  
  // Step 2: Remove table separators
  processed = processed.replace(/^\|[\s-:|]+\|$/gm, '');
  
  // Step 3: Handle multi-column tables generically
  processed = processed.replace(/^\|\s*([^|]+)\s*\|\s*([^|]+)\s*\|$/gm, (_, c1, c2) => {
    const t1 = c1?.trim() || '';
    const t2 = c2?.trim() || '';
    if (!t1 && !t2) return '';
    if (!t1) return t2;
    if (!t2) return t1;
    return `${t1} ${t2}`;
  });
  
  // Step 4: Clean remaining pipe characters
  processed = processed.replace(/^\s*\|\s*/gm, '');
  processed = processed.replace(/\s*\|\s*$/gm, '');
  
  // Step 5: Normalize footnotes based on detected format
  if (analysis.footnoteFormat === 'eurlex-link') {
    // Convert EUR-Lex footnote links: [(1)](url#ntr1-...) -> [^1]
    processed = processed.replace(/\[\((\d+)\)\]\([^)]*#ntr\d+-[^)]+\)/g, '[^$1]');
  }
  
  // Step 6: Clean markdown links but keep text
  processed = processed.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');
  
  // Step 7: Remove images
  processed = processed.replace(/!\[([^\]]*)\]\([^)]+\)/g, '');
  
  // Step 7b: Remove HTML comments (e.g. <!-- layout: ... -->)
  processed = processed.replace(/<!--[\s\S]*?-->/g, '');
  
  // Step 8: Clean HTML tags — add line breaks for block elements first
  processed = processed.replace(/<\/(?:p|div|tr|li|h[1-6]|dt|dd|blockquote|section|td|th)>/gi, '\n');
  processed = processed.replace(/<(?:p|div|tr|li|h[1-6]|dt|dd|blockquote|section)\b[^>]*>/gi, '\n');
  processed = processed.replace(/<br\s*\/?>/gi, '\n');
  processed = processed.replace(/<[^>]+>/g, '');
  // Decode common HTML entities
  processed = processed.replace(/&nbsp;/g, ' ');
  processed = processed.replace(/&amp;/g, '&');
  processed = processed.replace(/&lt;/g, '<');
  processed = processed.replace(/&gt;/g, '>');
  processed = processed.replace(/&quot;/g, '"');
  processed = processed.replace(/&#39;/g, "'");
  processed = processed.replace(/&#\d+;/g, (m) => {
    const code = parseInt(m.slice(2, -1));
    return String.fromCharCode(code);
  });
  
  // Step 8b: Strip markdown heading markers and emphasis from structural lines
  // e.g. "### Article 1" → "Article 1", "## CHAPTER 2" → "CHAPTER 2", "*Article 3*" → "Article 3"
  processed = processed.replace(/^#{1,6}\s+/gm, '');
  // Strip wrapping emphasis markers: *text* or **text** (but not bullet points like "* item")
  processed = processed.replace(/^\*{1,2}([^*\n]+)\*{1,2}\s*$/gm, '$1');
  
  // Step 8c: Remove PDF page markers like "## Page N", "EN N EN", "**EN** N **EN**", "EN" standalone
  processed = processed.replace(/^##\s*Page\s+\d+\s*$/gm, '');
  processed = processed.replace(/^\*{0,2}EN\*{0,2}\s+\d+\s+\*{0,2}EN\*{0,2}\s*$/gm, '');
  processed = processed.replace(/^\*{0,2}EN\*{0,2}\s*$/gm, '');
  
  // Step 9: Remove horizontal rules
  processed = processed.replace(/^\s*\*\s*\*\s*\*\s*$/gm, '');
  processed = processed.replace(/^\s*-{3,}\s*$/gm, '');
  
  // Step 10: Add line breaks before structural markers
  // Use a simpler approach that doesn't need variable-length lookbehinds
  const articleWords = 'Article|Artikel|Artículo|Articolo|Artigo|Artykuł|Článek|Článok|Članak|Articolul|Член|Άρθρο|Artikkel|Airteagal|Artikolu|Člen';
  // Break before "Article N" when NOT already at start of line, but NOT before inline refs like "Article 23(4)"
  processed = processed.replace(new RegExp(`([.;:!?])\\s*((?:${articleWords})\\s+\\d+)(?!\\s*\\()`, 'gim'), '$1\n$2');
  // Also ensure standalone "Article N" that happens to be mid-line gets separated, but only if followed by end-of-line or just a short title
  processed = processed.replace(new RegExp(`([.;:!?])\\s*((?:${articleWords})\\s+\\d+)\\s*$`, 'gim'), '$1\n$2');
  
  // For number-first languages (Hungarian, Finnish, Latvian, Lithuanian)
  processed = processed.replace(/([.;:!?])\s*(\d+)\.\s*(cikk|artikla|pants|straipsnis)/gim, '$1\n$2. $3');
  
  const chapterWords = 'CHAPTER|KAPITEL|CHAPITRE|CAPÍTULO|CAPO|HOOFDSTUK|ROZDZIAŁ|KAPITOLA|CAPITOLUL|ГЛАВА|ΚΕΦΑΛΑΙΟ|PEATÜKK|NODAΛA|SKYRIUS|POGLAVJE|POGLAVLJE|KAPITOLU|CAIBIDIL|FEJEZET|LUKU';
  processed = processed.replace(new RegExp(`([.;:!?\\n])\\s*((?:${chapterWords})\\s+[IVXLCDM\\d]+)`, 'gim'), '$1\n$2');
  // Also handle number-first chapter patterns (Hungarian, Finnish, Estonian, Latvian, Lithuanian)
  processed = processed.replace(/([.;:!?\n])\s*([IVXLCDM\d]+)\.\s*(FEJEZET|LUKU|PEATÜKK|NODAĻA|SKYRIUS)/gim, '$1\n$2. $3');
  
  const annexWords = 'ANNEX|ANHANG|ANNEXE|ANEXO|ALLEGATO|BIJLAGE|ZAŁĄCZNIK|PŘÍLOHA|PRÍLOHA|ANEXA|ПРИЛОЖЕНИЕ|ΠΑΡΑΡΤΗΜΑ|BILAGA|BILAG|LIITE|LISA|PIELIKUMS|PRIEDAS|PRILOGA|PRILOG|ANNESS|IARSCRÍBHINN|MELLÉKLET';
  processed = processed.replace(new RegExp(`([.;:!?\\n])\\s*((?:${annexWords})\\s+[IVXLCDM]+)`, 'gim'), '$1\n$2');
  // Number-first annex patterns
  processed = processed.replace(/([.;:!?\n])\s*([IVXLCDM]+)\.\s*(MELLÉKLET|PIELIKUMS|PRIEDAS)/gim, '$1\n$2. $3');
  
  // Step 11: Ensure recitals are on new lines
  processed = processed.replace(/([.;:])(\s*)\((\d{1,3})\)\s+/g, '$1\n($3) ');
  
  // Step 12: Normalize whitespace
  processed = processed.replace(/  +/g, ' ');
  processed = processed.replace(/\n{3,}/g, '\n\n');
  processed = processed.split('\n').map(line => line.trim()).join('\n');
  
  return processed;
}

// === Parsing functions ===
export function parseRecitals(lines: string[], lang: string, endLine: number): ParsedRecital[] {
  const recitals: ParsedRecital[] = [];
  const seenNumbers = new Set<number>();
  
  let currentRecital: ParsedRecital | null = null;
  let contentLines: string[] = [];
  let lastRecitalNumber = 0;
  
  const recitalPattern = /^\((\d+)\)\s*/;
  // Pattern for standalone recital number on its own line (EUR-Lex two-column table)
  const standaloneNumberPattern = /^\((\d+)\)\s*$/;
  
  for (let i = 0; i < endLine && i < lines.length; i++) {
    const trimmedLine = requireDefined(lines[i]).trim();
    if (!trimmedLine) continue;
    
    const match = trimmedLine.match(recitalPattern);
    if (match) {
      const num = parseInt(requireDefined(match[1]), 10);
      
      // Validate: recital numbers should be roughly sequential
      // Skip if number is way out of order (likely a numbered sub-point inside content)
      const isSequential = num === lastRecitalNumber + 1 || 
                           (num > lastRecitalNumber && num <= lastRecitalNumber + 5) ||
                           lastRecitalNumber === 0;
      
      if (!isSequential && currentRecital) {
        // This is likely a numbered point inside content, not a new recital
        contentLines.push(trimmedLine);
        continue;
      }
      
      // Save previous recital
      if (currentRecital && !seenNumbers.has(currentRecital.recitalNumber)) {
        currentRecital.content = (currentRecital.content + ' ' + contentLines.join(' ')).trim();
        if (currentRecital.content) {
          recitals.push(currentRecital);
          seenNumbers.add(currentRecital.recitalNumber);
        }
      }
      
      lastRecitalNumber = num;
      let initialContent = trimmedLine.replace(recitalPattern, '').trim();
      
      // If this line is JUST the number "(N)" with no content, grab the next non-empty line
      if (!initialContent && standaloneNumberPattern.test(trimmedLine)) {
        for (let j = i + 1; j < endLine && j < lines.length; j++) {
          const nextLine = requireDefined(lines[j]).trim();
          if (nextLine && !recitalPattern.test(nextLine)) {
            initialContent = nextLine;
            i = j; // skip ahead
            break;
          } else if (recitalPattern.test(nextLine)) {
            break; // next recital number found, don't consume it
          }
        }
      }
      
      currentRecital = {
        recitalNumber: num,
        content: initialContent,
      };
      contentLines = [];
    } else if (currentRecital) {
      contentLines.push(trimmedLine);
    }
  }
  
  // Save last recital
  if (currentRecital && !seenNumbers.has(currentRecital.recitalNumber)) {
    currentRecital.content = (currentRecital.content + ' ' + contentLines.join(' ')).trim();
    if (currentRecital.content) {
      recitals.push(currentRecital);
    }
  }
  
  return recitals.sort((a, b) => a.recitalNumber - b.recitalNumber);
}

export function parseArticles(lines: string[], lang: string, startLine: number, endLine: number): ParsedArticle[] {
  const articles: ParsedArticle[] = [];
  const seenNumbers = new Set<number>();
  const pattern = ARTICLE_PATTERNS[lang] || ARTICLE_PATTERNS["en"];
  const chapterPattern = CHAPTER_PATTERNS[lang] || CHAPTER_PATTERNS["en"];
  
  let currentArticle: ParsedArticle | null = null;
  let currentChapter = 0;
  let contentLines: string[] = [];
  
  for (let i = startLine; i < endLine && i < lines.length; i++) {
    const trimmedLine = requireDefined(lines[i]).trim();
    
    // Check for chapter
    const chapterMatch = trimmedLine.match(requireDefined(chapterPattern));
    if (chapterMatch) {
      currentChapter = romanToNumber(requireDefined(chapterMatch[1]));
      continue;
    }
    
    // Check for article - only match if line STARTS with article pattern (not inline references)
    const articleMatch = trimmedLine.match(requireDefined(pattern));
    if (articleMatch) {
      const articleNumber = parseInt(requireDefined(articleMatch[1]), 10);
      
      // Get the text after the article number
      const afterMatch = trimmedLine.replace(requireDefined(pattern), '').trim();
      
      // Distinguish real headings from inline references:
      // 1. Real heading: "Article 1" (standalone) or "Article 1\nSubject matter" (title on next line)  
      // 2. Inline ref: "Article 23(4) of Regulation..." or "Article 95(1) of Regulation..."
      // Key heuristic: if text immediately after the number starts with '(' (sub-paragraph ref)
      // or contains sentence-like text with common reference words, it's an inline reference
      const isSubParagraphRef = /^\(\d+\)/.test(afterMatch);
      const isInlineReference = isSubParagraphRef || 
        (afterMatch.length > 50 && /\b(of|Regulation|Directive|Decision|referred|paragraph|pursuant)\b/i.test(afterMatch)) ||
        (afterMatch.length > 300 && /[.;,]/.test(afterMatch));
      
      if (isInlineReference && currentArticle) {
        contentLines.push(requireDefined(lines[i]));
        continue;
      }
      
      // Save previous article
      if (currentArticle && !seenNumbers.has(currentArticle.articleNumber)) {
        currentArticle.content = contentLines.join('\n').trim();
        articles.push(currentArticle);
        seenNumbers.add(currentArticle.articleNumber);
      }
      
      const titlePart = afterMatch;
      
      // Build a language-aware default title
      const articleWord = Object.entries(ARTICLE_PATTERNS).find(([k]) => k === lang)?.[0] || 'en';
      const defaultTitleWords: Record<string, string> = {
        en: 'Article', de: 'Artikel', fr: 'Article', es: 'Artículo', it: 'Articolo',
        pt: 'Artigo', nl: 'Artikel', pl: 'Artykuł', cs: 'Článek', sk: 'Článok',
        hu: 'cikk', ro: 'Articolul', bg: 'Член', el: 'Άρθρο', sv: 'Artikel',
        da: 'Artikel', fi: 'artikla', et: 'Artikkel', lv: 'pants', lt: 'straipsnis',
        sl: 'člen', hr: 'Članak', mt: 'Artikolu', ga: 'Airteagal',
      };
      const defaultTitle = `${defaultTitleWords[lang] || 'Article'} ${articleNumber}`;
      
      currentArticle = {
        articleNumber,
        title: titlePart || defaultTitle,
        content: '',
        chapterNumber: currentChapter || undefined,
      };
      contentLines = [];
    } else if (currentArticle) {
      // Check if this is the title line (first non-empty line after header that was just the article number)
      const defaultTitlePattern = new RegExp(`^(Article|Artikel|Artículo|Articolo|Artigo|Artykuł|Článek|Článok|Articolul|Член|Άρθρο|Artikkel|Airteagal|Artikolu|cikk|artikla|pants|straipsnis|člen|Članak)\\s*${currentArticle.articleNumber}$`, 'i');
      const isTitlePlaceholder = defaultTitlePattern.test(currentArticle.title) || currentArticle.title === `Article ${currentArticle.articleNumber}`;
      
      if (isTitlePlaceholder && trimmedLine && contentLines.length === 0) {
        currentArticle.title = trimmedLine;
      } else {
        contentLines.push(requireDefined(lines[i]));
      }
    }
  }
  
  // Save last article
  if (currentArticle && !seenNumbers.has(currentArticle.articleNumber)) {
    currentArticle.content = contentLines.join('\n').trim();
    articles.push(currentArticle);
  }
  
  return articles.sort((a, b) => a.articleNumber - b.articleNumber);
}

export function parseDefinitions(articles: ParsedArticle[]): ParsedDefinition[] {
  const definitions: ParsedDefinition[] = [];
  const article2 = articles.find(a => a.articleNumber === 2);
  
  if (!article2) return definitions;
  
  // Multiple patterns for different languages
  const patterns = [
    /^\((\d+)\)\s*[''\""]([^''\"\"\n]+)[''\""]?\s*means\s*/i,
    /^\((\d+)\)\s*[''\""]?([^''\"\"\n]+)[''\""]?\s*(?:–|—|-|:)\s*/,
    /^\((\d+)\)\s*[''\""]([^''\"\"\n]+)[''\""]?\s*bezeichnet\s*/i,
    /^\((\d+)\)\s*[''\""]([^''\"\"\n]+)[''\""]?\s*désigne\s*/i,
  ];
  
  const lines = article2.content.split('\n');
  let currentDef: ParsedDefinition | null = null;
  let defContent: string[] = [];
  
  for (const line of lines) {
    const trimmed = line.trim();
    
    let match = null;
    for (const pattern of patterns) {
      match = trimmed.match(requireDefined(pattern));
      if (match) break;
    }
    
    if (match) {
      if (currentDef && currentDef.term && currentDef.definition) {
        currentDef.definition = (currentDef.definition + ' ' + defContent.join(' ')).trim();
        definitions.push(currentDef);
      }
      
      currentDef = {
        definitionNumber: parseInt(requireDefined(match[1]), 10),
        term: requireDefined(match[2]).trim().replace(/['\"';,]$/, ''),
        definition: trimmed.replace(match[0], '').trim(),
      };
      defContent = [];
    } else if (currentDef && trimmed) {
      defContent.push(trimmed);
    }
  }
  
  if (currentDef && currentDef.term) {
    currentDef.definition = (currentDef.definition + ' ' + defContent.join(' ')).trim();
    if (currentDef.definition) {
      definitions.push(currentDef);
    }
  }
  
  return definitions;
}

export function parseAnnexes(lines: string[], lang: string, startLine: number): ParsedAnnex[] {
  const annexes: ParsedAnnex[] = [];
  const pattern = ANNEX_PATTERNS[lang] || ANNEX_PATTERNS["en"];
  
  let currentAnnex: ParsedAnnex | null = null;
  let contentLines: string[] = [];
  let titleSet = false;
  
  for (let i = startLine; i < lines.length; i++) {
    const trimmedLine = requireDefined(lines[i]).trim();
    
    const annexMatch = trimmedLine.match(requireDefined(pattern));
    if (annexMatch) {
      if (currentAnnex) {
        currentAnnex.content = contentLines.join('\n').trim();
        annexes.push(currentAnnex);
      }
      
      const romanNumeral = requireDefined(annexMatch[1]).toUpperCase();
      currentAnnex = {
        annexNumber: romanToNumber(romanNumeral),
        romanNumeral,
        title: '',
        content: '',
      };
      contentLines = [];
      titleSet = false;
    } else if (currentAnnex) {
      if (!titleSet && trimmedLine) {
        currentAnnex.title = trimmedLine;
        titleSet = true;
      } else {
        contentLines.push(requireDefined(lines[i]));
      }
    }
  }
  
  if (currentAnnex) {
    currentAnnex.content = contentLines.join('\n').trim();
    annexes.push(currentAnnex);
  }
  
  return annexes;
}

export function parseFootnotes(text: string, analysis: StructureAnalysis): ParsedFootnote[] {
  const footnotes: ParsedFootnote[] = [];
  const seenMarkers = new Set<string>();
  
  // EUR-Lex footnotes at the end of document
  // Look for sections with multiple (n) OJ L... patterns
  const lines = text.split('\n');
  
  // Find the footnote section - usually at very end after annexes
  let footnoteStart = lines.length;
  for (let i = lines.length - 1; i >= Math.max(0, lines.length - 300); i--) {
    const line = requireDefined(lines[i]).trim();
    // Footnotes look like: (1) OJ L 257, 28.8.2014, p. 73.
    if (/^\([\d*]+\)\s+(?:OJ|ABl\.|GU|DO|Dz\.U\.|HL|JO)/i.test(line)) {
      footnoteStart = Math.min(footnoteStart, i);
    }
    // Also check for regulation/directive references
    if (/^\([\d*]+\)\s+(?:Regulation|Verordnung|Règlement|Reglamento|Regolamento|Rozporządzenie|Nařízení|Regulamentul|Регламент|Κανονισμός)/i.test(line)) {
      footnoteStart = Math.min(footnoteStart, i);
    }
  }
  
  // Parse footnotes from the detected section
  const footnoteSection = lines.slice(footnoteStart).join('\n');
  
  // Pattern for numbered footnotes: (1) content
  const footnotePattern = /^\((\d+|\*{1,3})\)\s+(.+)$/gm;
  let match;
  while ((match = footnotePattern.exec(footnoteSection)) !== null) {
    const marker = requireDefined(match[1]);
    const content = requireDefined(match[2]).trim();
    
    // Validate it looks like a legal reference
    if (content.length > 10 && !seenMarkers.has(marker)) {
      if (/OJ|ABl\.|GU|DO|Dz\.U\.|HL|JO|Regulation|Directive|Decision|Verordnung|Richtlinie|Beschluss|Règlement|Directive|Décision|EUR-Lex|CELEX/i.test(content)) {
        footnotes.push({ marker, content });
        seenMarkers.add(marker);
      }
    }
  }
  
  // Also check for inline [^n]: definitions
  const caretPattern = /\[\^(\d+)\]:\s*(.+)$/gm;
  while ((match = caretPattern.exec(text)) !== null) {
    const marker = requireDefined(match[1]);
    const content = requireDefined(match[2]).trim();
    if (content.length > 5 && !seenMarkers.has(marker)) {
      footnotes.push({ marker, content });
      seenMarkers.add(marker);
    }
  }
  
  return footnotes.sort((a, b) => {
    const aNum = parseInt(a.marker) || 999;
    const bNum = parseInt(b.marker) || 999;
    return aNum - bNum;
  });
}

// === Main parsing function ===
export async function parseDocumentAdaptive(
  text: string,
  options?: { requestedLanguage?: (string) | undefined }
): Promise<{
  content: ParsedContent;
  analysis: StructureAnalysis;
}> {
  // Step 1: Analyze structure
  const analysis = analyzeStructure(text);
  console.log('Structure analysis:', analysis);
  
  // Step 2: Preprocess based on analysis
  const processed = adaptivePreprocess(text, analysis);
  const lines = processed.split('\n');
  
  // Step 3: Find boundaries in processed text
  let adoptionLine = -1;
  let articlesStart = -1;
  let annexesStart = lines.length;
  
  for (let i = 0; i < lines.length; i++) {
    const line = requireDefined(lines[i]).trim();
    
    if (adoptionLine === -1) {
      for (const marker of ADOPTION_MARKERS) {
        if (marker.test(line)) {
          adoptionLine = i;
          break;
        }
      }
    }
    
    if (articlesStart === -1) {
      for (const pattern of Object.values(ARTICLE_PATTERNS)) {
        if (pattern.test(line)) {
          articlesStart = i;
          break;
        }
      }
    }
    
    if (annexesStart === lines.length) {
      for (const pattern of Object.values(ANNEX_PATTERNS)) {
        if (pattern.test(line)) {
          annexesStart = i;
          break;
        }
      }
    }
  }
  
  // Validate adoption line: it must appear before articles but after at least some recital-like content
  // If adoption line is too early (before line 50 AND before any recitals), it's a false positive (header text)
  let recitalsEnd: number;
  if (adoptionLine > 0 && adoptionLine < lines.length) {
    // Check there are actually recitals before this line
    const recitalsBefore = lines.slice(0, adoptionLine).filter(l => /^\s*\(\d+\)\s+/.test(l)).length;
    if (recitalsBefore >= 5) {
      recitalsEnd = adoptionLine;
    } else if (articlesStart > 0) {
      // Adoption line is likely in a header/preamble; use articlesStart as boundary
      recitalsEnd = articlesStart;
    } else {
      recitalsEnd = lines.length;
    }
  } else if (articlesStart > 0) {
    recitalsEnd = articlesStart;
  } else {
    recitalsEnd = lines.length;
  }
  
  // If no article start found, default to after recitals
  if (articlesStart === -1) {
    articlesStart = recitalsEnd > 0 && recitalsEnd < lines.length ? recitalsEnd : 0;
  }
  
  // Use caller-provided language when available; otherwise detected; only then fall back to English
  // This avoids false detection when languages share the same article word (e.g. DE/SV/NL/DA all use "Artikel")
  const parserLang = options?.requestedLanguage?.toLowerCase()
    || (analysis.detectedLanguage !== 'unknown' ? analysis.detectedLanguage : 'en');
  const articlesEnd = annexesStart > articlesStart ? annexesStart : lines.length;
  
  // Step 4: Parse all content types
  const recitals = parseRecitals(lines, parserLang, recitalsEnd);
  const articles = parseArticles(lines, parserLang, articlesStart, articlesEnd);
  const definitions = parseDefinitions(articles);
  const annexes = parseAnnexes(lines, parserLang, annexesStart);
  const footnotes = parseFootnotes(processed, analysis);
  
  const content: ParsedContent = {
    articles,
    recitals,
    definitions,
    annexes,
    footnotes,
    // Report the ACTUAL detected language, not the internal fallback
    detectedLanguage: analysis.detectedLanguage,
  };
  
  return { content, analysis };
}

// === Pattern learning (save successful patterns) ===
export async function saveSuccessfulPattern(
  languageCode: string,
  sourceType: string,
  patterns: {
    articlePattern?: (string) | undefined;
    recitalPattern?: (string) | undefined;
    chapterPattern?: (string) | undefined;
    annexPattern?: (string) | undefined;
    adoptionMarker?: (string) | undefined;
  },
  success: boolean
): Promise<void> {
  try {
    // First check if pattern exists
    const { data: existing } = await supabase
      .from('parsing_patterns')
      .select('id, success_count, failure_count')
      .eq('language_code', languageCode)
      .eq('source_type', sourceType)
      .maybeSingle();
    
    if (existing) {
      // Update existing
      const { error } = await supabase
        .from('parsing_patterns')
        .update({
          success_count: success ? (existing.success_count || 0) + 1 : existing.success_count,
          failure_count: !success ? (existing.failure_count || 0) + 1 : existing.failure_count,
          article_pattern: patterns.articlePattern || null,
          recital_pattern: patterns.recitalPattern || null,
          chapter_pattern: patterns.chapterPattern || null,
          annex_pattern: patterns.annexPattern || null,
          adoption_marker: patterns.adoptionMarker || null,
          last_used_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .eq('id', existing.id);
      
      if (error) console.error('Failed to update pattern:', error);
    } else {
      // Insert new
      const { error } = await supabase
        .from('parsing_patterns')
        .insert({
          language_code: languageCode,
          source_type: sourceType,
          article_pattern: patterns.articlePattern || null,
          recital_pattern: patterns.recitalPattern || null,
          chapter_pattern: patterns.chapterPattern || null,
          annex_pattern: patterns.annexPattern || null,
          adoption_marker: patterns.adoptionMarker || null,
          success_count: success ? 1 : 0,
          failure_count: success ? 0 : 1,
          last_used_at: new Date().toISOString(),
        });
      
      if (error) console.error('Failed to save pattern:', error);
    }
  } catch (err) {
    console.error('Error saving pattern:', err);
  }
}

export async function getLearnedPatterns(languageCode: string): Promise<{
  articlePattern?: (string) | undefined;
  recitalPattern?: (string) | undefined;
  chapterPattern?: (string) | undefined;
  annexPattern?: (string) | undefined;
  adoptionMarker?: (string) | undefined;
} | null> {
  try {
    const { data, error } = await supabase
      .from('parsing_patterns')
      .select('article_pattern, recital_pattern, chapter_pattern, annex_pattern, adoption_marker')
      .eq('language_code', languageCode)
      .order('success_count', { ascending: false })
      .limit(1)
      .maybeSingle();
    
    if (error || !data) return null;
    return {
      articlePattern: data.article_pattern || undefined,
      recitalPattern: data.recital_pattern || undefined,
      chapterPattern: data.chapter_pattern || undefined,
      annexPattern: data.annex_pattern || undefined,
      adoptionMarker: data.adoption_marker || undefined,
    };
  } catch {
    return null;
  }
}

// === Section boundaries for manual corrections ===
export interface SectionBoundaries {
  recitalStart?: (number) | undefined;
  recitalEnd?: (number) | undefined;
  articleStart?: (number) | undefined;
  articleEnd?: (number) | undefined;
  annexStart?: (number) | undefined;
  annexEnd?: (number) | undefined;
  footnoteStart?: (number) | undefined;
  footnoteEnd?: (number) | undefined;
}

export interface BoundaryMarkers {
  recitalStartText?: (string) | undefined;
  articleStartText?: (string) | undefined;
  annexStartText?: (string) | undefined;
  footnoteStartText?: (string) | undefined;
}

export async function saveSectionBoundaries(
  languageCode: string,
  sourceType: string,
  boundaries: SectionBoundaries,
  markers: BoundaryMarkers
): Promise<boolean> {
  try {
    // First check if pattern exists
    const { data: existing } = await supabase
      .from('parsing_patterns')
      .select('id')
      .eq('language_code', languageCode)
      .eq('source_type', sourceType)
      .maybeSingle();
    
    const boundariesJson = {
      recitals: boundaries.recitalStart !== undefined ? { start: boundaries.recitalStart, end: boundaries.recitalEnd } : undefined,
      articles: boundaries.articleStart !== undefined ? { start: boundaries.articleStart, end: boundaries.articleEnd } : undefined,
      annexes: boundaries.annexStart !== undefined ? { start: boundaries.annexStart, end: boundaries.annexEnd } : undefined,
      footnotes: boundaries.footnoteStart !== undefined ? { start: boundaries.footnoteStart, end: boundaries.footnoteEnd } : undefined,
    };
    
    const markersJson = {
      recitalStart: markers.recitalStartText,
      articleStart: markers.articleStartText,
      annexStart: markers.annexStartText,
      footnoteStart: markers.footnoteStartText,
    };
    
    if (existing) {
      const { error } = await supabase
        .from('parsing_patterns')
        .update({
          section_boundaries: boundariesJson,
          boundary_markers: markersJson,
          updated_at: new Date().toISOString(),
        })
        .eq('id', existing.id);
      
      if (error) {
        console.error('Failed to update boundaries:', error);
        return false;
      }
    } else {
      const { error } = await supabase
        .from('parsing_patterns')
        .insert({
          language_code: languageCode,
          source_type: sourceType,
          section_boundaries: boundariesJson,
          boundary_markers: markersJson,
          success_count: 0,
          failure_count: 0,
        });
      
      if (error) {
        console.error('Failed to save boundaries:', error);
        return false;
      }
    }
    
    toast.success('Section boundaries saved successfully');
    return true;
  } catch (err) {
    console.error('Error saving boundaries:', err);
    return false;
  }
}

export async function getSectionBoundaries(languageCode: string): Promise<{
  boundaries: SectionBoundaries;
  markers: BoundaryMarkers;
} | null> {
  try {
    const { data, error } = await supabase
      .from('parsing_patterns')
      .select('section_boundaries, boundary_markers')
      .eq('language_code', languageCode)
      .order('success_count', { ascending: false })
      .limit(1)
      .maybeSingle();
    
    if (error || !data) return null;
    
    const sb = data.section_boundaries as any || {};
    const bm = data.boundary_markers as any || {};
    
    return {
      boundaries: {
        recitalStart: sb.recitals?.start,
        recitalEnd: sb.recitals?.end,
        articleStart: sb.articles?.start,
        articleEnd: sb.articles?.end,
        annexStart: sb.annexes?.start,
        annexEnd: sb.annexes?.end,
        footnoteStart: sb.footnotes?.start,
        footnoteEnd: sb.footnotes?.end,
      },
      markers: {
        recitalStartText: bm.recitalStart,
        articleStartText: bm.articleStart,
        annexStartText: bm.annexStart,
        footnoteStartText: bm.footnoteStart,
      },
    };
  } catch {
    return null;
  }
}

// Helper: convert a character index in a string to a line number
function charIndexToLine(text: string, charIndex: number): number {
  let line = 0;
  for (let i = 0; i < Math.min(charIndex, text.length); i++) {
    if (text[i] === '\n') line++;
  }
  return line;
}

// Parse with manual boundaries applied
export async function parseDocumentWithBoundaries(
  text: string,
  boundaries: SectionBoundaries
): Promise<{ content: ParsedContent; analysis: StructureAnalysis }> {
  const analysis = analyzeStructure(text);
  const processed = adaptivePreprocess(text, analysis);
  const lines = processed.split('\n');
  
  const lang = analysis.detectedLanguage !== 'unknown' ? analysis.detectedLanguage : 'en';
  
  // Convert character indices to line numbers using actual newline counting
  // Boundaries are character offsets in the *original* sourceText, but we parse
  // the *processed* text. We do a best-effort conversion by searching for the
  // boundary marker text in the processed text and then counting lines.
  
  const convertBoundary = (charIdx: number | undefined, fallback: number): number => {
    if (charIdx === undefined) return fallback;
    // The charIdx is from the original text. Find approximate position in processed text.
    // Since preprocessing mostly preserves text order, use the same char index clamped to processed length.
    const clampedIdx = Math.min(charIdx, processed.length);
    return charIndexToLine(processed, clampedIdx);
  };
  
  const recitalsEnd = convertBoundary(
    boundaries.recitalEnd,
    analysis.adoptionLineIndex > 0 ? analysis.adoptionLineIndex : (analysis.firstArticleIndex > 0 ? analysis.firstArticleIndex : 200)
  );
  
  const articlesStart = convertBoundary(
    boundaries.articleStart,
    analysis.firstArticleIndex > 0 ? analysis.firstArticleIndex : 0
  );
  
  const articlesEnd = convertBoundary(
    boundaries.articleEnd,
    analysis.firstAnnexIndex > 0 ? analysis.firstAnnexIndex : lines.length
  );
  
  const annexesStart = convertBoundary(
    boundaries.annexStart,
    analysis.firstAnnexIndex > 0 ? analysis.firstAnnexIndex : lines.length
  );
  
  console.log('Parsing with boundaries:', {
    recitalsEnd,
    articlesStart,
    articlesEnd,
    annexesStart,
    totalLines: lines.length,
    boundaries,
  });
  
  const recitals = parseRecitals(lines, lang, recitalsEnd);
  const articles = parseArticles(lines, lang, articlesStart, articlesEnd);
  const definitions = parseDefinitions(articles);
  const annexes = parseAnnexes(lines, lang, annexesStart);
  const footnotes = parseFootnotes(processed, analysis);
  
  const content: ParsedContent = {
    articles,
    recitals,
    definitions,
    annexes,
    footnotes,
    detectedLanguage: lang,
  };
  
  return { content, analysis };
}
