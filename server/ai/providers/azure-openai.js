/**
 * Azure OpenAI Provider — Placeholder
 *
 * TODO — implement when ready:
 *   1. Install: bun add openai  (same SDK as OpenAI, different config)
 *   2. Set env: AZURE_OPENAI_ENDPOINT=https://<your-resource>.openai.azure.com
 *   3. Set env: AZURE_OPENAI_API_KEY=<your-key>
 *   4. Set env: AZURE_OPENAI_DEPLOYMENT=<deployment-name>  (e.g. "gpt-4o")
 *   5. Set env: AI_PROVIDER=azure
 *
 * Key differences from OpenAI:
 *   - Uses AzureOpenAI client constructor instead of OpenAI
 *   - Requires deployment name (model name mapped at deploy time)
 *   - API version must be specified (e.g. "2024-08-01-preview")
 *   - response_format: { type: 'json_object' } is supported in recent API versions
 *   - Structured output with json_schema is available in 2024-08-01-preview+
 */

import { AIProvider } from '../provider-interface.js';

export class AzureOpenAIProvider extends AIProvider {
  get name() {
    return 'azure-openai';
  }

  isAvailable() {
    return !!(
      process.env.AZURE_OPENAI_ENDPOINT &&
      process.env.AZURE_OPENAI_API_KEY &&
      process.env.AZURE_OPENAI_DEPLOYMENT
    );
  }

  async generateReport(description, brandContext = null) {
    throw new Error(
      'Azure OpenAI provider not yet implemented. ' +
      'Set AI_PROVIDER=azure and provide AZURE_OPENAI_ENDPOINT, AZURE_OPENAI_API_KEY, ' +
      'and AZURE_OPENAI_DEPLOYMENT. Install: bun add openai'
    );

    // TODO: Full implementation
    //
    // import { AzureOpenAI } from 'openai';
    // import { buildIntelligencePrompt } from '../prompts/intelligence.js';
    //
    // const client = new AzureOpenAI({
    //   endpoint: process.env.AZURE_OPENAI_ENDPOINT,
    //   apiKey: process.env.AZURE_OPENAI_API_KEY,
    //   apiVersion: '2024-08-01-preview',
    //   deployment: process.env.AZURE_OPENAI_DEPLOYMENT,
    // });
    //
    // const { system, user } = buildIntelligencePrompt(description, brandContext);
    //
    // const response = await client.chat.completions.create({
    //   model: process.env.AZURE_OPENAI_DEPLOYMENT, // Use deployment name as model
    //   messages: [
    //     { role: 'system', content: system },
    //     { role: 'user', content: user },
    //   ],
    //   temperature: 0.7,
    //   max_tokens: 3000,
    //   response_format: { type: 'json_object' },
    // });
    //
    // const raw = response.choices[0]?.message?.content;
    // if (!raw) throw new Error('Empty response from Azure OpenAI');
    // const report = JSON.parse(raw);
    // report.generatedAt = report.generatedAt || new Date().toISOString();
    // return report;
  }
}

export default AzureOpenAIProvider;
