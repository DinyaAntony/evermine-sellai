/**
 * AI Provider Factory
 *
 * Checks environment variables and returns the first available provider.
 * Priority order:
 *   1. AI_PROVIDER=openai   + OPENAI_API_KEY              → OpenAI
 *   2. AI_PROVIDER=azure    + AZURE_OPENAI_ENDPOINT + ... → Azure OpenAI
 *   3. AI_PROVIDER=claude   + ANTHROPIC_API_KEY           → Claude
 *   4. AI_PROVIDER=gemini   + GEMINI_API_KEY              → Gemini
 *   5. Default/fallback                                     → Mock (always available)
 *
 * Usage:
 *   import { getProvider } from './ai/index.js';
 *   const ai = getProvider();
 *   if (ai.isAvailable()) {
 *     const report = await ai.generateReport(description, brandContext);
 *   }
 */

import { MockProvider } from './providers/mock.js';
import { OpenAIProvider } from './providers/openai.js';
import { AzureOpenAIProvider } from './providers/azure-openai.js';
import { ClaudeProvider } from './providers/claude.js';
import { GeminiProvider } from './providers/gemini.js';

// All providers in priority order
const PROVIDERS = [
  OpenAIProvider,
  AzureOpenAIProvider,
  ClaudeProvider,
  GeminiProvider,
  MockProvider, // Fallback — always last, always available
];

/** @type {import('./provider-interface.js').AIProvider|null} */
let cachedProvider = null;

/**
 * Get the active AI provider based on environment variables.
 * Result is cached — call once at startup and reuse.
 *
 * @returns {import('./provider-interface.js').AIProvider}
 */
export function getProvider() {
  if (cachedProvider) {
    return cachedProvider;
  }

  const explicitProvider = process.env.AI_PROVIDER?.toLowerCase();

  // If AI_PROVIDER is explicitly set, find matching by name
  if (explicitProvider) {
    for (const ProviderClass of PROVIDERS) {
      const instance = new ProviderClass();
      if (instance.name === explicitProvider) {
        if (instance.isAvailable()) {
          console.log(`[AI] Using provider: ${instance.name}`);
          cachedProvider = instance;
          return instance;
        }
        throw new Error(
          `AI_PROVIDER=${explicitProvider} is configured but the required ` +
          `environment variables are missing. Check the provider's isAvailable() ` +
          `requirements or unset AI_PROVIDER to fall back to the mock engine.`
        );
      }
    }
    console.warn(
      `[AI] Unknown AI_PROVIDER="${explicitProvider}". ` +
      `Falling back to mock. Valid values: openai, azure, claude, gemini`
    );
  }

  // Auto-detect: first provider that reports isAvailable()
  for (const ProviderClass of PROVIDERS) {
    const instance = new ProviderClass();
    if (instance.name === 'mock') continue; // Skip mock in auto-detect, keep it as explicit fallback
    if (instance.isAvailable()) {
      console.log(`[AI] Auto-detected provider: ${instance.name}`);
      cachedProvider = instance;
      return instance;
    }
  }

  // Fallback to mock
  const mock = new MockProvider();
  console.log(`[AI] Using default provider: ${mock.name}`);
  cachedProvider = mock;
  return mock;
}

/**
 * Clear the cached provider (useful for testing).
 */
export function resetProvider() {
  cachedProvider = null;
}

export { MockProvider, OpenAIProvider, AzureOpenAIProvider, ClaudeProvider, GeminiProvider };
