import { Router } from 'express';
import crypto from 'crypto';
import { authMiddleware } from '../auth.js';
import { generateReport } from '../intelligence.js';
import db from '../db.js';

const router = Router();

// ── Simple in-memory URL cache (TTL: 1 hour) ──
const urlCache = new Map();
const CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour

function getCachedExtraction(url) {
  const key = crypto.createHash('sha256').update(url.trim().toLowerCase()).digest('hex');
  const entry = urlCache.get(key);
  if (!entry) return null;
  if (Date.now() - entry.timestamp > CACHE_TTL_MS) {
    urlCache.delete(key);
    return null;
  }
  return entry.data;
}

function setCachedExtraction(url, data) {
  const key = crypto.createHash('sha256').update(url.trim().toLowerCase()).digest('hex');
  urlCache.set(key, { data, timestamp: Date.now() });
}

// ── URL validation ──
function isValidUrl(str) {
  try {
    const url = new URL(str);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

// ── Strip HTML tags and extract visible text ──
function stripHtml(html) {
  return html
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// ── Extract metadata from HTML ──
function extractMetadata(html) {
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const title = titleMatch ? titleMatch[1].trim() : '';

  const descMatch = html.match(/<meta\s+name=["']description["']\s+content=["']([^"']*)["']/i);
  const metaDescription = descMatch ? descMatch[1].trim() : '';

  return { title, metaDescription };
}

// ── Fetch and extract content from a URL ──
async function fetchAndExtract(url) {
  // Check cache first
  const cached = getCachedExtraction(url);
  if (cached) return cached;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);

  let html;
  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'Evermine-SellAI/1.0 (marketing-intelligence)',
        'Accept': 'text/html,application/xhtml+xml',
      },
      redirect: 'follow',
    });
    clearTimeout(timeout);

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const contentType = response.headers.get('content-type') || '';
    if (!contentType.includes('text/html') && !contentType.includes('application/xhtml')) {
      throw new Error('NOT_HTML');
    }

    html = await response.text();
  } catch (err) {
    clearTimeout(timeout);
    if (err.message === 'NOT_HTML') {
      throw new Error('The URL does not point to a web page we can analyze. Try pasting a description instead.');
    }
    if (err.name === 'AbortError') {
      throw new Error('Could not fetch this URL. The request timed out. Please check the link and try again.');
    }
    throw new Error('Could not fetch this URL. Please check the link and try again.');
  }

  // Extract metadata
  const { title, metaDescription } = extractMetadata(html);

  // Extract visible text
  const bodyText = stripHtml(html);
  const truncatedText = bodyText.substring(0, 2000);

  // Check if we got enough content
  if (!title && !metaDescription && truncatedText.length < 50) {
    throw new Error("We couldn't extract enough information from this page. Try pasting a description instead.");
  }

  // Compose business description
  const parts = [];
  if (title) parts.push(`Business: ${title}`);
  if (metaDescription) parts.push(metaDescription);
  if (truncatedText) parts.push(`Site content: ${truncatedText}`);

  const composed = parts.join('. ');

  // Cache the result
  setCachedExtraction(url, composed);

  return composed;
}

/**
 * Extract a brand name from a business description.
 * Uses simple heuristics: looks for "We are X", "X is a", first proper nouns, etc.
 */
function extractBrandName(description) {
  const trimmed = description.trim();

  // Try "We are [Name]" or "I'm [Name]"
  const weAreMatch = trimmed.match(/(?:we(?:\s*'?re|'re|\s+are)|i(?:'?m|\s+am))\s+([A-Z][A-Za-z0-9&.'\- ]{1,40}?)(?:,|\.|\s+and|\s+is|\s+we|\s+our|\s+a|\s+an|\s+the|$)/i);
  if (weAreMatch) return weAreMatch[1].trim();

  // Try "[Name] is a..."
  const nameIsMatch = trimmed.match(/^([A-Z][A-Za-z0-9&.'\- ]{1,40}?)\s+is\s+an?\s+/i);
  if (nameIsMatch) return nameIsMatch[1].trim();

  // Try first sentence, extract first proper-noun-like phrase
  const firstSentence = trimmed.split(/[.!]\s+/)[0];
  const words = firstSentence.split(/\s+/);
  const properWords = [];
  for (const w of words) {
    if (/^[A-Z][a-z]{2,}$/.test(w)) {
      properWords.push(w);
    } else if (properWords.length > 0 && /^[A-Z][a-z]{1,}$/.test(w)) {
      properWords.push(w);
    } else if (properWords.length > 0) {
      break;
    }
  }
  if (properWords.length >= 1 && properWords.length <= 4) {
    return properWords.join(' ');
  }

  return null;
}

/**
 * POST /api/intelligence/generate
 *
 * Authenticated. Accepts { description } and returns a full marketing
 * intelligence report. The report is saved to the database for future
 * reference. Also auto-saves brand on first generation.
 */
router.post('/generate', authMiddleware, async (req, res) => {
  const { description } = req.body;

  if (!description || typeof description !== 'string' || description.trim().length < 10) {
    return res.status(400).json({
      error: 'Please provide a business description (at least 10 characters)',
    });
  }

  try {
    // Fetch saved brand context if any
    const savedBrand = db
      .prepare('SELECT * FROM brands WHERE user_id = ? ORDER BY updated_at DESC LIMIT 1')
      .get(req.userId);

    const brandContext = savedBrand
      ? { name: savedBrand.name, industry: savedBrand.industry, audience: savedBrand.audience, tone: savedBrand.tone }
      : null;

    // Generate the intelligence report with brand context (async — awaits LLM if real provider)
    const report = await generateReport(description.trim(), brandContext);

    // Auto-save brand if this is the first report for the user
    const existingBrand = db
      .prepare('SELECT id FROM brands WHERE user_id = ? LIMIT 1')
      .get(req.userId);

    if (!existingBrand) {
      const brandName = extractBrandName(description.trim());
      db.prepare(
        'INSERT INTO brands (user_id, name, description, industry, audience) VALUES (?, ?, ?, ?, ?)'
      ).run(
        req.userId,
        brandName || 'My Business',
        description.trim(),
        report.industry.name,
        `${report.audience.primary}. ${report.audience.secondary || ''}`
      );
    } else {
      // Update the description so it's always the latest
      db.prepare(
        'UPDATE brands SET description = ?, updated_at = CURRENT_TIMESTAMP WHERE user_id = ?'
      ).run(description.trim(), req.userId);
    }

    // Determine brand_id for report
    const brand = db
      .prepare('SELECT id FROM brands WHERE user_id = ? LIMIT 1')
      .get(req.userId);

    // Save to database
    const stmt = db.prepare(
      'INSERT INTO reports (user_id, brand_id, input_description, ai_output_json) VALUES (?, ?, ?, ?)'
    );
    const result = stmt.run(req.userId, brand?.id || null, description.trim(), JSON.stringify(report));

    // Return the report with its database ID
    return res.json({
      id: result.lastInsertRowid,
      ...report,
    });
  } catch (err) {
    console.error('Intelligence generation error:', err);
    return res.status(500).json({ error: 'Failed to generate intelligence report' });
  }
});

/**
 * POST /api/intelligence/generate-from-url
 *
 * Authenticated. Accepts { url } and returns a full marketing intelligence
 * report based on the scraped page content. Fetches the URL, extracts
 * title, meta description, and body text, composes a description, and
 * runs the same intelligence engine as /generate.
 */
router.post('/generate-from-url', authMiddleware, async (req, res) => {
  const { url } = req.body;

  if (!url || typeof url !== 'string' || !url.trim()) {
    return res.status(400).json({
      error: 'Please provide a URL to analyze.',
    });
  }

  if (!isValidUrl(url.trim())) {
    return res.status(400).json({
      error: 'Please provide a valid URL (starting with http:// or https://).',
    });
  }

  try {
    // Fetch and extract content from the URL
    const composedDescription = await fetchAndExtract(url.trim());

    // Fetch saved brand context if any
    const savedBrand = db
      .prepare('SELECT * FROM brands WHERE user_id = ? ORDER BY updated_at DESC LIMIT 1')
      .get(req.userId);

    const brandContext = savedBrand
      ? { name: savedBrand.name, industry: savedBrand.industry, audience: savedBrand.audience, tone: savedBrand.tone }
      : null;

    // Generate the intelligence report
    const report = await generateReport(composedDescription, brandContext);

    // Auto-save brand if first report
    const existingBrand = db
      .prepare('SELECT id FROM brands WHERE user_id = ? LIMIT 1')
      .get(req.userId);

    if (!existingBrand) {
      const brandName = extractBrandName(composedDescription);
      db.prepare(
        'INSERT INTO brands (user_id, name, description, industry, audience) VALUES (?, ?, ?, ?, ?)'
      ).run(
        req.userId,
        brandName || 'My Business',
        composedDescription,
        report.industry.name,
        `${report.audience.primary}. ${report.audience.secondary || ''}`
      );
    } else {
      db.prepare(
        'UPDATE brands SET description = ?, updated_at = CURRENT_TIMESTAMP WHERE user_id = ?'
      ).run(composedDescription, req.userId);
    }

    // Determine brand_id for report
    const brand = db
      .prepare('SELECT id FROM brands WHERE user_id = ? LIMIT 1')
      .get(req.userId);

    // Save to database
    const stmt = db.prepare(
      'INSERT INTO reports (user_id, brand_id, input_description, ai_output_json) VALUES (?, ?, ?, ?)'
    );
    const result = stmt.run(req.userId, brand?.id || null, composedDescription, JSON.stringify(report));

    return res.json({
      id: result.lastInsertRowid,
      ...report,
      input_description: composedDescription,
    });
  } catch (err) {
    console.error('URL intelligence generation error:', err);

    // Pass through user-friendly errors from fetchAndExtract
    if (
      err.message.includes('Could not fetch') ||
      err.message.includes('couldn\'t extract') ||
      err.message.includes('does not point to a web page')
    ) {
      return res.status(422).json({ error: err.message });
    }

    return res.status(500).json({ error: 'Failed to generate intelligence report from URL' });
  }
});

/**
 * GET /api/intelligence/reports
 *
 * Authenticated. Returns the user's past reports (latest first).
 */
router.get('/reports', authMiddleware, (req, res) => {
  const reports = db
    .prepare(
      'SELECT id, input_description, created_at FROM reports WHERE user_id = ? ORDER BY created_at DESC LIMIT 20'
    )
    .all(req.userId);

  return res.json({ reports });
});

/**
 * GET /api/intelligence/reports/:id
 *
 * Authenticated. Returns a specific report with full AI output.
 */
router.get('/reports/:id', authMiddleware, (req, res) => {
  const report = db
    .prepare('SELECT * FROM reports WHERE id = ? AND user_id = ?')
    .get(req.params.id, req.userId);

  if (!report) {
    return res.status(404).json({ error: 'Report not found' });
  }

  return res.json({
    id: report.id,
    input_description: report.input_description,
    ...JSON.parse(report.ai_output_json),
  });
});

/**
 * GET /api/intelligence/brand
 *
 * Authenticated. Returns the user's saved brand profile.
 */
router.get('/brand', authMiddleware, (req, res) => {
  const brand = db
    .prepare('SELECT id, name, description, industry, audience, tone, created_at, updated_at FROM brands WHERE user_id = ? ORDER BY updated_at DESC LIMIT 1')
    .get(req.userId);

  if (!brand) {
    return res.json({ brand: null });
  }

  return res.json({ brand });
});

/**
 * POST /api/intelligence/brand
 *
 * Authenticated. Saves or updates the user's brand profile.
 * Accepts { name, description, industry, audience, tone }.
 */
router.post('/brand', authMiddleware, (req, res) => {
  const { name, description, industry, audience, tone } = req.body;

  if (!name && !description && !industry && !audience && !tone) {
    return res.status(400).json({ error: 'At least one brand field is required' });
  }

  try {
    const existing = db
      .prepare('SELECT id FROM brands WHERE user_id = ? LIMIT 1')
      .get(req.userId);

    if (existing) {
      // Update
      const fields = [];
      const values = [];
      if (name !== undefined) { fields.push('name = ?'); values.push(name); }
      if (description !== undefined) { fields.push('description = ?'); values.push(description); }
      if (industry !== undefined) { fields.push('industry = ?'); values.push(industry); }
      if (audience !== undefined) { fields.push('audience = ?'); values.push(audience); }
      if (tone !== undefined) { fields.push('tone = ?'); values.push(tone); }
      fields.push('updated_at = CURRENT_TIMESTAMP');
      values.push(req.userId);

      db.prepare(`UPDATE brands SET ${fields.join(', ')} WHERE user_id = ?`).run(...values);
    } else {
      // Insert
      db.prepare(
        'INSERT INTO brands (user_id, name, description, industry, audience, tone) VALUES (?, ?, ?, ?, ?, ?)'
      ).run(req.userId, name || null, description || null, industry || null, audience || null, tone || null);
    }

    const brand = db
      .prepare('SELECT id, name, description, industry, audience, tone, created_at, updated_at FROM brands WHERE user_id = ?')
      .get(req.userId);

    return res.json({ brand });
  } catch (err) {
    console.error('Brand save error:', err);
    return res.status(500).json({ error: 'Failed to save brand' });
  }
});

export default router;
