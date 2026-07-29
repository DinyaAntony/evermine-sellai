/**
 * Provider Interface — Base class / contract all AI providers must follow.
 *
 * Every provider must implement:
 *   - `name`         → provider identifier string
 *   - `isAvailable()` → true/false if the provider can be used (env vars present, etc.)
 *   - `generateReport(description, brandContext)` → structured report JSON
 *
 * The report format must match:
 * {
 *   industry:   { name, confidence, factors, competitors, marketNote },
 *   audience:   { primary, secondary, demographics },
 *   platforms:  [{ platform, icon, strategy, frequency, format, confidence, reasoning }],
 *   psychology: [{ principle, application }],
 *   summary:    string,
 *   generatedAt: ISO-8601 string
 * }
 */

export class AIProvider {
  /** @returns {string} Human-readable provider name */
  get name() {
    throw new Error('Provider must implement `name` getter');
  }

  /** @returns {boolean} Whether this provider is ready to use */
  isAvailable() {
    throw new Error('Provider must implement `isAvailable()`');
  }

  /**
   * Generate a full marketing intelligence report.
   *
   * @param {string} description - User's business description
   * @param {object|null} brandContext - Optional saved brand data
   * @param {string} [brandContext.name]
   * @param {string} [brandContext.industry]
   * @param {string} [brandContext.audience]
   * @param {string} [brandContext.tone]
   * @returns {Promise<object>} Full report matching the schema above
   */
  async generateReport(description, brandContext = null) {
    throw new Error('Provider must implement `generateReport()`');
  }
}

export default AIProvider;
