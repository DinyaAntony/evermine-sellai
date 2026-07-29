/**
 * OpenAI Provider — Placeholder
 *
 * TODO — implement when ready:
 *   1. Install: bun add openai
 *   2. Set env: OPENAI_API_KEY=sk-...
 *   3. Set env: AI_PROVIDER=openai
 *
 * Implementation outline:
 *   - Import OpenAI SDK
 *   - In generateReport(), call client.chat.completions.create()
 *   - Use buildIntelligencePrompt() from ../prompts/intelligence.js for system + user messages
 *   - Set model: "gpt-4o" (or "gpt-4o-mini" for cost savings)
 *   - Parse the response using JSON.parse() on the assistant's message content
 *   - Strip markdown code fences if the model wraps JSON in ```json ... ```
 *   - Validate the response shape before returning
 *   - Handle errors: rate limits (429), content filtering, JSON parse failures
 */

import { AIProvider } from '../provider-interface.js';

export class OpenAIProvider extends AIProvider {
  get name() {
    return 'openai';
  }

  isAvailable() {
    return !!(process.env.OPENAI_API_KEY);
  }

  async generateReport(description, brandContext = null) {
    throw new Error(
      'OpenAI provider not yet implemented. ' +
      'Set AI_PROVIDER=openai and provide OPENAI_API_KEY. ' +
      'Install the OpenAI SDK: bun add openai'
    );

    // TODO: Full implementation
    //
    // import OpenAI from 'openai';
    // import { buildIntelligencePrompt } from '../prompts/intelligence.js';
    //
    // const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    // const { system, user } = buildIntelligencePrompt(description, brandContext);
    //
    // const response = await client.chat.completions.create({
    //   model: 'gpt-4o',
    //   messages: [
    //     { role: 'system', content: system },
    //     { role: 'user', content: user },
    //   ],
    //   temperature: 0.7,
    //   max_tokens: 3000,
    //   response_format: { type: 'json_object' }, // Structured output mode
    // });
    //
    // const raw = response.choices[0]?.message?.content;
    // if (!raw) throw new Error('Empty response from OpenAI');
    //
    // // Structured output mode returns valid JSON directly
    // const report = JSON.parse(raw);
    //
    // // Ensure generatedAt is present
    // report.generatedAt = report.generatedAt || new Date().toISOString();
    // return report;
  }
}

export default OpenAIProvider;
