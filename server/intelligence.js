/**
 * Intelligence Engine — Thin re-export via the AI provider abstraction.
 *
 * All intelligence logic has been moved to server/ai/providers/mock.js.
 * This module now delegates to the active provider (mock or real LLM)
 * based on environment variables.
 *
 * Swapping in a real AI provider is a zero-code change:
 *   AI_PROVIDER=openai OPENAI_API_KEY=sk-... bun run start
 */

import { getProvider } from './ai/index.js';

const ai = getProvider();

/**
 * Generate a full marketing intelligence report.
 * Delegates to the active AI provider.
 *
 * @param {string} description - User's business description
 * @param {object|null} brandContext - Optional saved brand data
 * @returns {Promise<object>} Full report matching the API schema
 */
export async function generateReport(description, brandContext = null) {
  return ai.generateReport(description, brandContext);
}
