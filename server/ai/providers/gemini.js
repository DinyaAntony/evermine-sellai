/**
 * Gemini (Google) Provider — Placeholder
 *
 * TODO — implement when ready:
 *   1. Install: bun add @google/generative-ai
 *   2. Set env: GEMINI_API_KEY=<your-key>
 *   3. Set env: AI_PROVIDER=gemini
 *
 * Key differences from OpenAI:
 *   - Uses GenerativeModel API with systemInstruction
 *   - Response is in response.text() — parse the JSON from that
 *   - JSON mode: set generationConfig.responseMimeType = "application/json"
 *   - Recommended model: "gemini-2.0-flash" (fast) or "gemini-2.5-pro" (powerful)
 *   - Safety settings may need adjustment for marketing content
 */

import { AIProvider } from '../provider-interface.js';

export class GeminiProvider extends AIProvider {
  get name() {
    return 'gemini';
  }

  isAvailable() {
    return !!(process.env.GEMINI_API_KEY);
  }

  async generateReport(description, brandContext = null) {
    throw new Error(
      'Gemini provider not yet implemented. ' +
      'Set AI_PROVIDER=gemini and provide GEMINI_API_KEY. ' +
      'Install: bun add @google/generative-ai'
    );

    // TODO: Full implementation
    //
    // import { GoogleGenerativeAI } from '@google/generative-ai';
    // import { buildIntelligencePrompt } from '../prompts/intelligence.js';
    //
    // const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    // const { system, user } = buildIntelligencePrompt(description, brandContext);
    //
    // const model = genAI.getGenerativeModel({
    //   model: 'gemini-2.0-flash',
    //   systemInstruction: system,
    //   generationConfig: {
    //     temperature: 0.7,
    //     maxOutputTokens: 3000,
    //     responseMimeType: 'application/json',
    //   },
    // });
    //
    // const result = await model.generateContent(user);
    // const response = result.response;
    // const raw = response.text();
    //
    // if (!raw) throw new Error('Empty response from Gemini');
    // const report = JSON.parse(raw);
    // report.generatedAt = report.generatedAt || new Date().toISOString();
    // return report;
  }
}

export default GeminiProvider;
