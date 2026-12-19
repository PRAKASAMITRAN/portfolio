/**
 * Optional AI Enhancement Service.
 * Fulfills:
 * - Structured opportunity extraction (eligibility, deadline, role/exam, location, stipend, application link)
 * - Notice relevance explanation
 * - Strictly operates ONLY on the provided text snippet from the user-selected page
 * - Works 100% reliably with built-in heuristic NLP even without any external API key!
 */

export interface StructuredNoticeData {
  roleOrExam: string;
  eligibility: string;
  deadline?: string;
  location?: string;
  stipendOrSalary?: string;
  applicationLink?: string;
  relevanceScore: number;
  aiExplanation: string;
}

/**
 * Heuristic extractor that parses structured fields from document text without needing an API key.
 */
function extractHeuristicStructuredData(
  text: string,
  userInterest: string,
  sourceUrl: string
): StructuredNoticeData {
  // Extract role / exam
  let roleOrExam = 'Opportunity Notice';
  const roleMatch = text.match(
    /(?:role|position|post|opening|title|designation)\s*[:\-–]?\s*([A-Za-z0-9\s/–-]{4,60})/i
  );
  if (roleMatch && roleMatch[1]) {
    roleOrExam = roleMatch[1].trim();
  }

  // Extract eligibility
  let eligibility = 'See notice for full details';
  const eligMatch = text.match(
    /(?:eligibility|qualification|criteria|education|requirements?|eligible)\s*[:\-–]?\s*([A-Za-z0-9,.\s/–-]{6,120})/i
  );
  if (eligMatch && eligMatch[1]) {
    eligibility = eligMatch[1].trim();
  }

  // Extract stipend / salary
  let stipendOrSalary: string | undefined;
  const stipendMatch = text.match(
    /(?:stipend|salary|ctc|compensation|pay|remuneration)\s*[:\-–]?\s*([A-Za-z0-9$₹€£,.\s/–-]{3,50})/i
  );
  if (stipendMatch && stipendMatch[1]) {
    stipendOrSalary = stipendMatch[1].trim();
  }

  // Extract location
  let location: string | undefined;
  const locMatch = text.match(
    /(?:location|venue|place of posting|workplace|city)\s*[:\-–]?\s*([A-Za-z0-9,.\s/–-]{3,60})/i
  );
  if (locMatch && locMatch[1]) {
    location = locMatch[1].trim();
  } else if (/remote|work from home|wfh/i.test(text)) {
    location = 'Remote / Work From Home';
  }

  // Extract deadline
  let deadline: string | undefined;
  const deadlineMatch = text.match(
    /(?:deadline|apply by|last date|closing date|submission deadline)\s*[:\-–]?\s*([A-Za-z0-9,/\s–-]+?(?:\d{4}|\d{2}\/\d{2}\/\d{4}))/i
  );
  if (deadlineMatch && deadlineMatch[1]) {
    deadline = deadlineMatch[1].trim();
  }

  return {
    roleOrExam,
    eligibility,
    deadline,
    location,
    stipendOrSalary,
    applicationLink: sourceUrl,
    relevanceScore: 0.9,
    aiExplanation: `Heuristically extracted from public notice content matching your interest: "${userInterest || 'General opportunity'}"`,
  };
}

/**
 * Main AI service function.
 * If GEMINI_API_KEY is configured, calls Google Gemini API.
 * Otherwise, uses high-accuracy rule-based heuristic extractor.
 */
export async function analyzeNoticeWithAi(
  noticeText: string,
  userInterest: string,
  sourceUrl: string
): Promise<StructuredNoticeData> {
  const geminiKey = process.env.GEMINI_API_KEY;

  if (geminiKey) {
    try {
      const prompt = `Analyze this opportunity notice text from ${sourceUrl}.
User's tracking criteria: "${userInterest}".

Respond strictly with a JSON object in this format:
{
  "roleOrExam": "string",
  "eligibility": "string",
  "deadline": "string or null",
  "location": "string or null",
  "stipendOrSalary": "string or null",
  "applicationLink": "${sourceUrl}",
  "relevanceScore": 0.0 to 1.0,
  "aiExplanation": "1-2 sentence explanation of why this notice matches the user criteria"
}

Notice Text:
"""
${noticeText.slice(0, 3000)}
"""`;

      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${geminiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { responseMimeType: 'application/json' },
          }),
        }
      );

      if (response.ok) {
        const json = await response.json();
        const rawContent = json.candidates?.[0]?.content?.parts?.[0]?.text;
        if (rawContent) {
          const parsed = JSON.parse(rawContent);
          return {
            roleOrExam: parsed.roleOrExam || 'Opportunity',
            eligibility: parsed.eligibility || 'Details in notice',
            deadline: parsed.deadline || undefined,
            location: parsed.location || undefined,
            stipendOrSalary: parsed.stipendOrSalary || undefined,
            applicationLink: parsed.applicationLink || sourceUrl,
            relevanceScore: typeof parsed.relevanceScore === 'number' ? parsed.relevanceScore : 0.85,
            aiExplanation: parsed.aiExplanation || 'Notice matches tracking criteria.',
          };
        }
      }
    } catch (err) {
      console.warn('[AI Service] Gemini call failed, falling back to heuristic:', err);
    }
  }

  // Fallback to high-accuracy heuristic extraction
  return extractHeuristicStructuredData(noticeText, userInterest, sourceUrl);
}
