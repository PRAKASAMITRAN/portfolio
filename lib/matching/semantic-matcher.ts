import { extractExcerpt, extractDeadlineFromText } from './keyword-matcher';

export interface SemanticMatchResult {
  matched: boolean;
  matchedConcept: string;
  sourceKeyword: string;
  relevanceScore: number;
  relevanceReason: string;
  excerpt: string;
  extractedDeadline?: Date;
}

// Curated synonym & semantic expansion ontology for opportunity domains
const OPPORTUNITY_SYNONYM_MAP: Record<string, string[]> = {
  // Software / Tech Roles
  'software internship': ['sde intern', 'swe intern', 'software developer intern', 'engineering intern', 'technology intern', 'co-op engineer'],
  'internship': ['intern', 'internships', 'summer analyst', 'graduate trainee', 'apprentice', 'fellowship', 'student worker'],
  'software engineering': ['software engineer', 'software developer', 'sde', 'swe', 'full stack developer', 'backend engineer', 'frontend engineer'],
  'data science': ['data scientist', 'machine learning engineer', 'ai engineer', 'data analyst', 'ml intern'],

  // Scholarships & Fellowships
  'scholarship': ['fellowship', 'grant', 'financial aid', 'bursary', 'stipend', 'tuition assistance', 'endowment'],
  'fellowship': ['scholarship', 'research grant', 'visiting scholar', 'postdoctoral fellowship'],

  // Exams & Government / University notices
  'exam': ['examination', 'admit card', 'prelims', 'mains', 'written test', 'hall ticket', 'selection test'],
  'recruitment': ['hiring notice', 'job vacancy', 'walk-in interview', 'employment notification', 'openings', 'careers'],
  'phd': ['doctoral', 'doctor of philosophy', 'research scholar', 'ph.d. admission'],
};

/**
 * Checks if the text matches any semantic expansion of the user's keywords.
 */
export function findSemanticSynonymMatches(
  text: string,
  targetKeywords: string[]
): SemanticMatchResult[] {
  if (!text || targetKeywords.length === 0) return [];

  const lowerText = text.toLowerCase();
  const results: SemanticMatchResult[] = [];

  for (const userKeyword of targetKeywords) {
    const cleanUserKw = userKeyword.trim().toLowerCase();

    // Check synonym clusters
    let synonyms: string[] = OPPORTUNITY_SYNONYM_MAP[cleanUserKw] || [];

    // Also check partial matching in synonym keys
    if (synonyms.length === 0) {
      for (const [key, list] of Object.entries(OPPORTUNITY_SYNONYM_MAP)) {
        if (cleanUserKw.includes(key) || key.includes(cleanUserKw)) {
          synonyms = list;
          break;
        }
      }
    }

    for (const syn of synonyms) {
      const synLower = syn.toLowerCase();
      const matchIndex = lowerText.indexOf(synLower);

      if (matchIndex !== -1) {
        const excerpt = extractExcerpt(text, matchIndex, syn.length);
        const deadline = extractDeadlineFromText(excerpt) || extractDeadlineFromText(text.slice(0, 1000));

        results.push({
          matched: true,
          matchedConcept: syn,
          sourceKeyword: userKeyword,
          relevanceScore: 0.85,
          relevanceReason: `Semantic match: detected '${syn}' which relates to your watch keyword '${userKeyword}'`,
          excerpt,
          extractedDeadline: deadline,
        });
        break; // One strong synonym match per user keyword is sufficient
      }
    }
  }

  return results;
}

/**
 * Scores text relevance against natural-language interest description.
 * E.g., "software engineering internships for 2027 graduates in India"
 */
export function evaluateInterestDescriptionRelevance(
  text: string,
  interestDescription: string,
  negativeFeedbackTerms: string[] = []
): { score: number; reason: string; excerpt?: string } {
  if (!text || !interestDescription) {
    return { score: 0, reason: '' };
  }

  const lowerText = text.toLowerCase();

  // 1. Check user-learned negative feedback terms (user marked prior alerts irrelevant)
  for (const neg of negativeFeedbackTerms) {
    if (neg && lowerText.includes(neg.toLowerCase())) {
      return {
        score: 0.2,
        reason: `Filtered/penalized because page matches previously downvoted pattern '${neg}'`,
      };
    }
  }

  // 2. Tokenize meaningful terms in the interest description (skip stop words)
  const stopWords = new Set(['for', 'the', 'and', 'in', 'at', 'with', 'to', 'a', 'an', 'of', 'on', 'or', 'is', 'by']);
  const tokens = interestDescription
    .toLowerCase()
    .replace(/[^\w\s]/g, '')
    .split(/\s+/)
    .filter((w) => w.length > 2 && !stopWords.has(w));

  if (tokens.length === 0) return { score: 0, reason: '' };

  let matchedTokens = 0;
  const matchedTokenList: string[] = [];
  let firstIndex = -1;

  for (const token of tokens) {
    const idx = lowerText.indexOf(token);
    if (idx !== -1) {
      matchedTokens++;
      matchedTokenList.push(token);
      if (firstIndex === -1 || idx < firstIndex) {
        firstIndex = idx;
      }
    }
  }

  const score = matchedTokens / tokens.length;
  const percentage = Math.round(score * 100);

  const excerpt = firstIndex !== -1 ? extractExcerpt(text, firstIndex, 30) : text.slice(0, 200);

  return {
    score,
    reason: `Relevance score ${percentage}%: matched key terms [${matchedTokenList.join(', ')}] from your interest description`,
    excerpt,
  };
}
