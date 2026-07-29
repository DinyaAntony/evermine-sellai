/**
 * Mock Provider — Keyword-based intelligence engine.
 *
 * This is the default provider (always available). It uses a keyword-matching
 * heuristic against 10 industry taxonomies to produce realistic, varied
 * marketing intelligence reports. The output format matches exactly what
 * real LLM providers will produce when implemented.
 *
 * All logic migrated from server/intelligence.js — the original engine.
 */

import { AIProvider } from '../provider-interface.js';
import { buildIntelligencePrompt } from '../prompts/intelligence.js';

// ── Industry taxonomy ──

const INDUSTRY_MAP = [
  {
    keywords: ['coffee', 'roast', 'beans', 'cafe', 'barista', 'espresso', 'latte', 'brew', 'cold brew', 'single origin'],
    name: 'Specialty Coffee & DTC E-commerce',
    competitors: ['Blue Bottle Coffee', 'Trade Coffee', 'Atlas Coffee Club', 'Stumptown', 'Intelligentsia'],
    marketNote: 'The specialty coffee market is projected at $28B globally (2024), with DTC subscription models growing 18% YoY.',
    audience: {
      primary: 'Urban professionals aged 25–40 who value quality, sustainability, and convenience',
      secondary: 'Health-conscious millennials aged 22–35 interested in organic, ethically sourced products',
      demographics: '60% female, median HHI $85K+, concentrated in coastal metro areas',
    },
  },
  {
    keywords: ['saas', 'software', 'platform', 'app', 'b2b', 'cloud', 'api', 'automation', 'workflow', 'enterprise'],
    name: 'SaaS / B2B Technology',
    competitors: ['Salesforce', 'HubSpot', 'Notion', 'Airtable', 'Figma'],
    marketNote: 'Global SaaS market valued at $317B in 2024, growing at 18% CAGR.',
    audience: {
      primary: 'Decision-makers in mid-market companies: CTOs, VPs of Engineering, Product leaders aged 30–50',
      secondary: 'Individual contributors and team leads evaluating tools; early adopters in tech-forward orgs',
      demographics: '70% male, concentrated in tech hubs, median company size 50–500 employees',
    },
  },
  {
    keywords: ['fitness', 'gym', 'workout', 'health', 'wellness', 'yoga', 'training', 'nutrition', 'supplement', 'protein'],
    name: 'Health & Fitness',
    competitors: ['Peloton', 'Whoop', 'MyFitnessPal', 'Nike Training Club', 'Lululemon'],
    marketNote: 'Digital fitness market projected at $30B by 2027, with hybrid (digital + physical) models leading.',
    audience: {
      primary: 'Active adults 22–45 seeking convenient, tech-enabled fitness solutions',
      secondary: 'Fitness enthusiasts aged 18–35 who track performance and share results socially',
      demographics: '55% female, skews urban, high engagement on Instagram and TikTok',
    },
  },
  {
    keywords: ['fashion', 'clothing', 'apparel', 'streetwear', 'luxury', 'accessories', 'shoes', 'sneakers'],
    name: 'Fashion & Apparel',
    competitors: ['Everlane', 'Allbirds', 'Warby Parker', 'Gymshark', 'SKIMS'],
    marketNote: 'DTC fashion is a $120B segment; social commerce and sustainability are key growth drivers.',
    audience: {
      primary: 'Style-conscious consumers 18–35 who shop primarily online and via social media',
      secondary: 'Sustainability-minded shoppers 25–45 seeking ethical, transparent brands',
      demographics: '65% female on Instagram/Pinterest; 50% Gen Z on TikTok',
    },
  },
  {
    keywords: ['food', 'restaurant', 'delivery', 'meal', 'recipe', 'grocery', 'organic', 'snack', 'beverage', 'drink'],
    name: 'Food & Beverage',
    competitors: ['Daily Harvest', 'Imperfect Foods', 'Misfits Market', 'Factor', 'Olipop'],
    marketNote: 'DTC food and beverage growing at 22% YoY, driven by health-conscious and convenience-seeking consumers.',
    audience: {
      primary: 'Health-aware professionals 28–45 seeking convenient, quality food options',
      secondary: 'Busy parents aged 30–50 looking for healthy family meal solutions',
      demographics: 'Broad demographic, 60% female, strong suburban presence',
    },
  },
  {
    keywords: ['real estate', 'property', 'home', 'mortgage', 'rental', 'listing', 'realtor', 'housing'],
    name: 'Real Estate & PropTech',
    competitors: ['Zillow', 'Redfin', 'Opendoor', 'Compass', 'Rentberry'],
    marketNote: 'PropTech market at $32B; AI-driven valuation and virtual tours are transforming the space.',
    audience: {
      primary: 'First-time homebuyers aged 28–40, digitally native, research-heavy',
      secondary: 'Real estate investors and agents seeking data-driven tools',
      demographics: 'Even gender split, median age 34, concentrated in growing metro areas',
    },
  },
  {
    keywords: ['education', 'learning', 'course', 'teach', 'student', 'tutor', 'skill', 'training', 'bootcamp'],
    name: 'EdTech & Online Learning',
    competitors: ['Coursera', 'Udemy', 'Skillshare', 'Duolingo', 'MasterClass'],
    marketNote: 'Global EdTech market at $340B; micro-learning and AI tutoring are fastest-growing segments.',
    audience: {
      primary: 'Career-switchers and upskillers aged 24–40 seeking flexible, affordable learning',
      secondary: 'Enterprise L&D teams sourcing training for distributed workforces',
      demographics: '55% male, global, median age 31, price-sensitive but value convenience',
    },
  },
  {
    keywords: ['beauty', 'skincare', 'cosmetics', 'makeup', 'hair', 'serum', 'moisturizer', 'clean beauty'],
    name: 'Beauty & Cosmetics',
    competitors: ['Glossier', 'The Ordinary', 'Drunk Elephant', 'Fenty Beauty', 'Rare Beauty'],
    marketNote: 'Global beauty market at $580B; clean beauty and personalization are dominant trends.',
    audience: {
      primary: 'Beauty enthusiasts 18–35, highly active on TikTok/Instagram, ingredient-conscious',
      secondary: 'Skincare-focused consumers 25–50 seeking clinical-grade formulations',
      demographics: '85% female, Gen Z and Millennial dominant, influenced by creators',
    },
  },
  {
    keywords: ['travel', 'hotel', 'booking', 'flight', 'trip', 'vacation', 'airbnb', 'tour', 'destination'],
    name: 'Travel & Hospitality',
    competitors: ['Airbnb', 'Booking.com', 'Hopper', 'Klook', 'GetYourGuide'],
    marketNote: 'Global travel market recovered to $1.9T; experiential and sustainable travel are key trends.',
    audience: {
      primary: 'Experience-seeking travelers 25–45 who prioritize unique stays and local culture',
      secondary: 'Budget-conscious Gen Z travelers aged 18–28 planning group trips',
      demographics: 'Even gender split, skews higher income, concentrated in urban markets',
    },
  },
  {
    keywords: ['finance', 'banking', 'invest', 'crypto', 'payment', 'fintech', 'loan', 'credit', 'insurance'],
    name: 'FinTech & Financial Services',
    competitors: ['Stripe', 'Plaid', 'Chime', 'Robinhood', 'Ramp'],
    marketNote: 'FinTech market at $310B; embedded finance and AI-driven underwriting are transformative.',
    audience: {
      primary: 'Tech-savvy professionals 25–45 seeking modern, fee-free financial tools',
      secondary: 'Small business owners and freelancers needing integrated financial management',
      demographics: '65% male, median age 32, concentrated in metro tech hubs',
    },
  },
];

// ── Platform strategies ──

const PLATFORM_STRATEGIES = {
  instagram: {
    formats: ['Reels (15-60 sec)', 'Carousel posts (5-10 slides)', 'Stories with polls/links'],
    frequencies: ['4-5x per week', 'Daily Stories', '3-4x per week'],
    angles: [
      'Behind-the-scenes content showing your process, team, and sourcing',
      'Educational carousels breaking down industry topics your audience cares about',
      'User-generated content and customer testimonials with strong social proof',
      'Before/after transformations that demonstrate product value visually',
      'Limited drops and exclusive launches to drive urgency and engagement',
    ],
  },
  linkedin: {
    formats: ['Thought-leadership articles (800-1200 words)', 'Industry insight posts', 'Company updates and milestones'],
    frequencies: ['3-4x per week', '2-3x per week', 'Daily on weekdays'],
    angles: [
      'Data-driven industry insights that position you as a category expert',
      'Founder story and company mission to build brand trust and authority',
      'Case studies and ROI data proving your product/service impact',
      'Hiring and culture content to attract top talent',
      'Partnership announcements and B2B relationship building',
    ],
  },
  tiktok: {
    formats: ['Short-form video (15-60 sec)', 'Trend-jacking content', 'Day-in-the-life / process videos'],
    frequencies: ['1-2x per day', '3-5x per week', 'Daily posts'],
    angles: [
      'Trend-driven content that connects your brand to current cultural moments',
      'Quick tips and hacks that deliver immediate, shareable value',
      'Authentic founder/employee POV content that humanizes the brand',
      'Product demos in an entertaining, fast-paced format',
      'Duets and stitches engaging with your community and industry',
    ],
  },
};

// ── Psychology principles ──

const PSYCHOLOGY_PRINCIPLES = [
  {
    principle: 'Social Proof',
    explanation: 'People trust what others validate. Featuring customer reviews, testimonials, UGC, and community size reduces perceived risk and builds trust.',
  },
  {
    principle: 'Authority',
    explanation: 'Expertise signals (certifications, data-backed claims, industry recognition) increase credibility. Positioning your brand as a category authority drives conversion.',
  },
  {
    principle: 'Reciprocity',
    explanation: 'Giving value first — free samples, educational content, tools — creates a psychological obligation to reciprocate, increasing conversion likelihood.',
  },
  {
    principle: 'Scarcity',
    explanation: 'Limited availability or time-bound offers trigger loss aversion. People are more motivated by the fear of missing out than by gain.',
  },
  {
    principle: 'Liking',
    explanation: 'People buy from brands they like. Authentic storytelling, shared values, and relatable founder content build emotional connection and loyalty.',
  },
  {
    principle: 'Commitment & Consistency',
    explanation: 'Small initial commitments (newsletter signup, free trial) lead to larger commitments (purchase, subscription) due to the desire to stay consistent.',
  },
  {
    principle: 'Unity',
    explanation: 'Shared identity — being part of a tribe or movement — creates powerful brand loyalty. "People like us do things like this."',
  },
  {
    principle: 'Anchoring',
    explanation: 'The first piece of information presented serves as a reference point. Premium positioning through pricing, design, and messaging sets value expectations.',
  },
  {
    principle: 'Loss Aversion',
    explanation: 'People feel losses ~2x more intensely than equivalent gains. Framing offers as "don\'t miss out on savings" outperforms "gain savings."',
  },
  {
    principle: 'The Halo Effect',
    explanation: 'A positive impression in one area (e.g., beautiful packaging) influences perception in other areas (e.g., product quality). Cohesive premium branding matters.',
  },
];

// ── Helpers ──

function randBetween(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pickRandom(arr, count = 1) {
  const shuffled = [...arr].sort(() => Math.random() - 0.5);
  return count === 1 ? shuffled[0] : shuffled.slice(0, count);
}

function confidenceScore() {
  const roll = Math.random();
  if (roll < 0.7) return randBetween(78, 95);
  if (roll < 0.9) return randBetween(60, 77);
  return randBetween(42, 59);
}

function findIndustry(description) {
  // For URL-derived descriptions, strip structural prefixes to focus on the
  // actual page content keywords. This gives better matching accuracy when
  // the description was composed from scraped page data.
  let cleaned = description;
  if (cleaned.includes('Business:') || cleaned.includes('Site content:')) {
    cleaned = cleaned
      .replace(/^Business:\s*/i, '')
      .replace(/\.\s*Site content:\s*/i, '. ')
      .replace(/\.\s*$/i, '');
  }
  const lower = cleaned.toLowerCase();
  let bestMatch = null;
  let bestScore = 0;

  for (const industry of INDUSTRY_MAP) {
    let score = 0;
    for (const kw of industry.keywords) {
      if (lower.includes(kw)) score += 1;
      // Partial matches
      if (kw.length > 5) {
        for (let i = 0; i <= kw.length - 5; i++) {
          if (lower.includes(kw.substring(i, i + 5))) score += 0.3;
        }
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestMatch = industry;
    }
  }

  // Fallback: default industry if nothing matches
  if (!bestMatch || bestScore < 1) {
    bestMatch = {
      name: 'Consumer Brand & Digital Commerce',
      competitors: ['Warby Parker', 'Casper', 'Away', 'Glossier', 'Allbirds'],
      marketNote: 'Broad DTC brand space; recommend narrowing industry focus for more precise analysis.',
      audience: {
        primary: 'Digitally native consumers aged 22–40 who discover and buy products online',
        secondary: 'Value-conscious shoppers seeking quality, convenience, and brand authenticity',
        demographics: 'Broad demographic, skews urban, median age 31, active on social media',
      },
    };
  }

  return { industry: bestMatch, keywordScore: bestScore };
}

// ── Provider ──

export class MockProvider extends AIProvider {
  get name() {
    return 'mock';
  }

  /** Mock is always available — no env vars needed. */
  isAvailable() {
    return true;
  }

  /**
   * Generate a full marketing intelligence report from a business description.
   *
   * Also exposes `buildPrompt(description, brandContext)` for consistency
   * with LLM providers — the mock doesn't use it, but the method is available
   * for testing and migration.
   *
   * @param {string} description - The user's business description
   * @param {object} [brandContext] - Optional saved brand data for personalization
   * @returns {Promise<object>} Full report matching the API schema
   */
  async generateReport(description, brandContext = null) {
    const { industry, keywordScore } = findIndustry(description);

    // If brand context has a saved industry, prefer it (with higher confidence)
    const effectiveIndustryName = brandContext?.industry || industry.name;
    const effectiveAudience = brandContext?.audience
      ? { primary: brandContext.audience, secondary: industry.audience.secondary, demographics: industry.audience.demographics }
      : { ...industry.audience };

    // ── Industry ──
    const industryConfidence = brandContext?.industry
      ? randBetween(88, 97)
      : keywordScore >= 3
        ? randBetween(85, 96)
        : keywordScore >= 1.5
          ? randBetween(72, 88)
          : randBetween(55, 75);

    const industryFactors = [
      { factor: 'Keyword match strength', weight: randBetween(35, 45), detail: `Matched ${Math.round(keywordScore)} key industry terms` },
      { factor: 'Market category clarity', weight: randBetween(25, 35), detail: 'Clear DTC/consumer signal in description' },
      { factor: 'Product specificity', weight: randBetween(20, 30), detail: 'Product category identifiable from description' },
    ];
    if (brandContext?.industry) {
      industryFactors.unshift({
        factor: 'Saved brand context',
        weight: randBetween(40, 50),
        detail: `Previously identified as "${brandContext.industry}" — using saved brand data for higher accuracy`,
      });
    }

    // ── Audience ──
    const audience = effectiveAudience;

    // ── Platforms ──
    const platforms = ['instagram', 'linkedin', 'tiktok'].map((platform) => {
      const strategy = PLATFORM_STRATEGIES[platform];
      const selectedAngles = pickRandom(strategy.angles, 3);
      const confidence = confidenceScore();

      const factors = [
        { factor: 'Audience-platform fit', weight: randBetween(30, 45), detail: `Your target audience shows high engagement on ${platform.charAt(0).toUpperCase() + platform.slice(1)}` },
        { factor: 'Content format alignment', weight: randBetween(25, 35), detail: `Your product lends itself well to ${strategy.formats[0]} format` },
        { factor: 'Competitor benchmark', weight: randBetween(20, 30), detail: `Top competitors see ${randBetween(2, 8)}% engagement rate on this platform` },
      ];

      return {
        platform: platform.charAt(0).toUpperCase() + platform.slice(1),
        icon: platform,
        strategy: selectedAngles.join('. '),
        frequency: pickRandom(strategy.frequencies),
        format: strategy.formats.join(', '),
        confidence,
        reasoning: { factors },
      };
    });

    // ── Psychology ──
    const psychologyCount = randBetween(3, 4);
    const selectedPsychology = pickRandom(PSYCHOLOGY_PRINCIPLES, psychologyCount).map((p) => ({
      principle: p.principle,
      application: p.explanation,
    }));

    // ── Summary ──
    const brandNameRef = brandContext?.name ? `**${brandContext.name}**` : 'your business';
    const summary = `Based on your description, we've identified ${brandNameRef} as operating in the **${effectiveIndustryName}** space. Your primary audience is **${audience.primary}**, with a secondary reach into **${audience.secondary}**. We recommend a multi-platform content strategy with emphasis on visual storytelling and social proof — the two strongest conversion drivers in your category. Each recommendation below includes full transparency into the reasoning behind it.`;

    return {
      industry: {
        name: effectiveIndustryName,
        confidence: industryConfidence,
        factors: industryFactors,
        competitors: industry.competitors,
        marketNote: industry.marketNote,
      },
      audience,
      platforms,
      psychology: selectedPsychology,
      summary,
      generatedAt: new Date().toISOString(),
    };
  }

  /**
   * Build a prompt for this request (for logging/testing/debugging).
   * The mock doesn't use LLM prompts but exposes this for consistency.
   */
  buildPrompt(description, brandContext = null) {
    return buildIntelligencePrompt(description, brandContext);
  }
}

export default MockProvider;
