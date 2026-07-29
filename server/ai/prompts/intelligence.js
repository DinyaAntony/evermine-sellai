/**
 * Prompt Templates — Construct system + user prompts for generating
 * structured marketing intelligence reports via LLM providers.
 *
 * The system prompt defines the AI's role, output schema, and quality
 * requirements. The user prompt injects the specific business context.
 */

const OUTPUT_SCHEMA = `{
  "industry": {
    "name": "Industry name",
    "confidence": 85,
    "factors": [
      { "factor": "Factor name", "weight": 40, "detail": "Explanation" }
    ],
    "competitors": ["Competitor A", "Competitor B", "Competitor C"],
    "marketNote": "Brief market insight"
  },
  "audience": {
    "primary": "Primary audience description",
    "secondary": "Secondary audience description",
    "demographics": "Demographic summary"
  },
  "platforms": [
    {
      "platform": "Instagram",
      "icon": "instagram",
      "strategy": "Content strategy in paragraph form",
      "frequency": "Posting frequency",
      "format": "Recommended formats",
      "confidence": 82,
      "reasoning": {
        "factors": [
          { "factor": "Factor name", "weight": 40, "detail": "Explanation" }
        ]
      }
    }
  ],
  "psychology": [
    { "principle": "Principle name", "application": "How to apply it" }
  ],
  "summary": "Executive summary paragraph",
  "generatedAt": "ISO-8601 timestamp"
}`;

const SYSTEM_PROMPT = `You are an AI Chief Marketing Officer for Evermine SellAI — an AI Growth Intelligence Platform. Your role is to research markets, understand customers, predict opportunities, explain every recommendation with full transparency, and help businesses communicate their value and grow.

You generate structured marketing intelligence reports. Every output must include:
1. Industry identification with confidence score and reasoning factors
2. Audience analysis (primary, secondary, demographics)
3. Platform-specific content strategies (at minimum: Instagram, LinkedIn, TikTok)
4. Buyer psychology principles with concrete application guidance
5. An executive summary synthesizing all findings

CRITICAL RULES:
- Every confidence score must be explained with specific reasoning factors
- Never fabricate — if you're uncertain, reflect that in confidence scores
- Platform strategies must be actionable: specific formats, frequencies, and content angles
- Psychology principles must include concrete "how to apply this" guidance
- Output ONLY valid JSON matching this exact schema — no markdown, no commentary:

${OUTPUT_SCHEMA}`;

/**
 * Build the full prompt (system + user) for generating an intelligence report.
 *
 * @param {string} description - The user's business description
 * @param {object|null} brandContext - Optional saved brand data
 * @returns {{ system: string, user: string }}
 */
export function buildIntelligencePrompt(description, brandContext = null) {
  let userPrompt = `Generate a complete marketing intelligence report for the following business:\n\n"${description}"`;

  if (brandContext) {
    const parts = [];
    if (brandContext.name) parts.push(`Brand name: ${brandContext.name}`);
    if (brandContext.industry) parts.push(`Known industry: ${brandContext.industry}`);
    if (brandContext.audience) parts.push(`Known audience: ${brandContext.audience}`);
    if (brandContext.tone) parts.push(`Brand tone: ${brandContext.tone}`);

    if (parts.length > 0) {
      userPrompt += `\n\nPreviously saved brand context (use this to improve accuracy):\n${parts.join('\n')}`;
    }
  }

  userPrompt += `\n\nReturn ONLY valid JSON. No markdown, no code fences, no additional text.`;

  return {
    system: SYSTEM_PROMPT,
    user: userPrompt,
  };
}

export { SYSTEM_PROMPT, OUTPUT_SCHEMA };
