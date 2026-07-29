/**
 * Claude (Anthropic) Provider — Placeholder
 *
 * TODO — implement when ready:
 *   1. Install: bun add @anthropic-ai/sdk
 *   2. Set env: ANTHROPIC_API_KEY=sk-ant-...
 *   3. Set env: AI_PROVIDER=claude
 *
 * Key differences from OpenAI:
 *   - Messages API uses `system` as a top-level param, not a message role
 *   - No native JSON mode — rely on prompt instructions to return JSON
 *   - May wrap JSON in ```json fences; strip before parsing
 *   - Recommended model: "claude-sonnet-4-20250514" (or "claude-3-5-sonnet-20241022")
 *   - Max tokens must be specified
 */

import { AIProvider } from '../provider-interface.js';

export class ClaudeProvider extends AIProvider {
  get name() {
    return 'claude';
  }

  isAvailable() {
    return !!(process.env.ANTHROPIC_API_KEY);
  }

  async generateReport(description, brandContext = null) {
    throw new Error(
      'Claude provider not yet implemented. ' +
      'Set AI_PROVIDER=claude and provide ANTHROPIC_API_KEY. ' +
      'Install: bun add @anthropic-ai/sdk'
    );

    // TODO: Full implementation
    //
    // import Anthropic from '@anthropic-ai/sdk';
    // import { buildIntelligencePrompt } from '../prompts/intelligence.js';
    //
    // const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
    // const { system, user } = buildIntelligencePrompt(description, brandContext);
    //
    // const response = await client.messages.create({
    //   model: 'claude-sonnet-4-20250514',
    //   max_tokens: 4000,
    //   system,  // Claude uses system as top-level param, not a message role
    //   messages: [
    //     { role: 'user', content: user },
    //   ],
    //   temperature: 0.7,
    // });
    //
    // const raw = response.content[0]?.text;
    // if (!raw) throw new Error('Empty response from Claude');
    //
    // // Claude may wrap JSON in markdown fences — strip them
    // const json = raw.replace(/```json\s*/g, '').replace(/```\s*/g, '').trim();
    // const report = JSON.parse(json);
    // report.generatedAt = report.generatedAt || new Date().toISOString();
    // return report;
  }
}

export default ClaudeProvider;
