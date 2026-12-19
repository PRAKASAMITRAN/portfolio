/**
 * Exact keyword and phrase matching engine with word-boundary awareness and snippet extraction.
 */

export interface KeywordMatchResult {
  matched: boolean;
  matchedKeyword: string;
  excerpt: string;
  matchType: 'KEYWORD' | 'PHRASE';
  extractedDeadline?: Date;
  matchIndices?: [number, number];
}

const DEADLINE_PATTERNS = [
  /(?:deadline|apply by|last date(?:[^:\n]{0,35})|closing date|submission deadline|valid until|applications close)\s*[:\-–]?\s*([A-Za-z0-9,/\s–-]+?(?:\d{4}|\d{2}\/\d{2}\/\d{4}))/i,
  /((?:January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{1,2}(?:st|nd|rd|th)?,?\s+\d{4})/i,
  /(\d{1,2}[/-]\d{1,2}[/-]\d{2,4})/,
];

export function extractDeadlineFromText(text: string): Date | undefined {
  for (const pattern of DEADLINE_PATTERNS) {
    const match = text.match(pattern);
    if (match && match[1]) {
      const candidateStr = match[1].trim();
      const parsed = new Date(candidateStr);
      if (!isNaN(parsed.getTime()) && parsed.getFullYear() >= 2024 && parsed.getFullYear() <= 2035) {
        return parsed;
      }
    }
  }
  return undefined;
}

/**
 * Extracts a concise excerpt around the matched index.
 */
export function extractExcerpt(text: string, startIndex: number, matchLength: number, contextRadius: number = 100): string {
  const start = Math.max(0, startIndex - contextRadius);
  const end = Math.min(text.length, startIndex + matchLength + contextRadius);

  let snippet = text.slice(start, end).trim();
  if (start > 0) snippet = '...' + snippet;
  if (end < text.length) snippet = snippet + '...';

  return snippet;
}

/**
 * Parses user keyword input into cleaned individual keywords/phrases.
 */
export function parseKeywords(rawKeywords: string): string[] {
  if (!rawKeywords) return [];

  // Support JSON array or comma-separated list
  if (rawKeywords.trim().startsWith('[') && rawKeywords.trim().endsWith(']')) {
    try {
      const parsed = JSON.parse(rawKeywords);
      if (Array.isArray(parsed)) {
        return parsed.map((k) => String(k).trim()).filter(Boolean);
      }
    } catch {
      // Fall through to comma split
    }
  }

  return rawKeywords
    .split(/[,;\n]+/)
    .map((k) => k.trim())
    .filter((k) => k.length > 0);
}

/**
 * Checks if text contains any of the target keywords or phrases with word boundaries.
 */
export function findKeywordMatches(text: string, keywordsInput: string | string[]): KeywordMatchResult[] {
  const keywords = Array.isArray(keywordsInput) ? keywordsInput : parseKeywords(keywordsInput);
  if (!text || keywords.length === 0) return [];

  const results: KeywordMatchResult[] = [];
  const lowerText = text.toLowerCase();

  for (const rawKw of keywords) {
    const kw = rawKw.trim();
    if (!kw) continue;

    const lowerKw = kw.toLowerCase();
    const isPhrase = kw.includes(' ');

    let matchIndex = -1;
    let matchLength = kw.length;

    if (isPhrase) {
      // Phrase match: exact sequence of words
      matchIndex = lowerText.indexOf(lowerKw);
    } else {
      // Single word match with word boundary regex
      const escaped = kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(`\\b${escaped}\\b`, 'i');
      const execResult = regex.exec(text);
      if (execResult) {
        matchIndex = execResult.index;
        matchLength = execResult[0].length;
      }
    }

    if (matchIndex !== -1) {
      const excerpt = extractExcerpt(text, matchIndex, matchLength);
      const extractedDeadline = extractDeadlineFromText(excerpt) || extractDeadlineFromText(text.slice(0, 1000));

      results.push({
        matched: true,
        matchedKeyword: kw,
        excerpt,
        matchType: isPhrase ? 'PHRASE' : 'KEYWORD',
        extractedDeadline,
        matchIndices: [matchIndex, matchIndex + matchLength],
      });
    }
  }

  return results;
}
