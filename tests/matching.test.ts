import { describe, it, expect } from 'vitest';
import {
  findKeywordMatches,
  parseKeywords,
  extractDeadlineFromText,
  extractExcerpt,
} from '../lib/matching/keyword-matcher';
import {
  findSemanticSynonymMatches,
  evaluateInterestDescriptionRelevance,
} from '../lib/matching/semantic-matcher';

describe('Keyword and Phrase Matching Engine', () => {
  it('parses comma-separated keywords and trims whitespace', () => {
    const raw = ' internship, scholarship , SDE intern, exam ';
    const parsed = parseKeywords(raw);
    expect(parsed).toEqual(['internship', 'scholarship', 'SDE intern', 'exam']);
  });

  it('parses JSON formatted keywords', () => {
    const raw = '["software engineering", "fellowship"]';
    const parsed = parseKeywords(raw);
    expect(parsed).toEqual(['software engineering', 'fellowship']);
  });

  it('matches exact keyword with word boundaries', () => {
    const text = 'We are hiring a summer intern for our cloud infrastructure team.';
    const matches = findKeywordMatches(text, ['intern']);
    expect(matches.length).toBe(1);
    expect(matches[0].matchedKeyword).toBe('intern');
    expect(matches[0].matchType).toBe('KEYWORD');
  });

  it('does NOT match partial substring with word boundaries', () => {
    // "intern" should not match "internal" or "international"
    const text = 'This is an internal memo regarding international policy.';
    const matches = findKeywordMatches(text, ['intern']);
    expect(matches.length).toBe(0);
  });

  it('matches multi-word phrases correctly', () => {
    const text = 'Applications open for software engineering intern positions.';
    const matches = findKeywordMatches(text, ['software engineering intern']);
    expect(matches.length).toBe(1);
    expect(matches[0].matchedKeyword).toBe('software engineering intern');
    expect(matches[0].matchType).toBe('PHRASE');
  });

  it('generates a clean contextual excerpt surrounding the match', () => {
    const text = 'Prefix words before the match. Nexus Labs announces internship opening today. Suffix words following.';
    const matches = findKeywordMatches(text, ['internship']);
    expect(matches[0].excerpt).toContain('Nexus Labs announces internship opening');
  });

  it('extracts deadline dates from standard text patterns', () => {
    const text1 = 'Last date to submit application: December 25, 2026 for all candidates.';
    const deadline1 = extractDeadlineFromText(text1);
    expect(deadline1).toBeDefined();
    expect(deadline1?.getFullYear()).toBe(2026);
    expect(deadline1?.getMonth()).toBe(11); // December is month 11
  });
});

describe('Semantic Relevance Matching Engine', () => {
  it('expands domain synonyms (e.g. software internship -> SDE Intern)', () => {
    const noticeText = 'Nexus Labs is recruiting an SDE Intern for the high-performance computing unit.';
    const matches = findSemanticSynonymMatches(noticeText, ['software internship']);
    expect(matches.length).toBeGreaterThan(0);
    expect(matches[0].matchedConcept).toBe('sde intern');
    expect(matches[0].relevanceReason).toContain('Semantic match: detected');
  });

  it('scores natural language interest relevance based on key token overlap', () => {
    const pageText =
      'Nexus Labs invites applications for 2027 graduate software engineering internships located in India tech center.';
    const interest = 'software engineering internships for 2027 graduates in India';
    const evalResult = evaluateInterestDescriptionRelevance(pageText, interest);
    expect(evalResult.score).toBeGreaterThanOrEqual(0.8);
    expect(evalResult.reason).toContain('Relevance score');
  });

  it('penalizes/filters notices matching user downvoted negative terms', () => {
    const pageText = 'Marketing sales internship opening in downtown.';
    const interest = 'software engineering internships';
    const negativeTerms = ['marketing sales'];
    const evalResult = evaluateInterestDescriptionRelevance(pageText, interest, negativeTerms);
    expect(evalResult.score).toBeLessThan(0.3);
    expect(evalResult.reason).toContain('previously downvoted');
  });
});
