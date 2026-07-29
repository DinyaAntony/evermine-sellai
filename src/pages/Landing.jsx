import React from 'react';
import GlassPanel from '../components/GlassPanel';
import Button from '../components/Button';

/* ── Inline SVG Icons (Lucide-style, 1.5px stroke, teal) ── */

const IconMarket = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--accent-primary)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10" />
    <path d="M2 12h20" />
    <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
  </svg>
);

const IconAudience = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--accent-primary)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
  </svg>
);

const IconContent = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--accent-primary)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
    <line x1="3" y1="9" x2="21" y2="9" />
    <line x1="9" y1="21" x2="9" y2="9" />
  </svg>
);

/* ── Feature data ── */

const features = [
  {
    icon: <IconMarket />,
    title: 'Market Intelligence',
    description: 'Deep market research and industry positioning powered by AI that explains every finding.',
  },
  {
    icon: <IconAudience />,
    title: 'Audience Analysis',
    description: 'Understand your ideal customers with precision — demographics, behaviors, and motivations.',
  },
  {
    icon: <IconContent />,
    title: 'Content Strategy',
    description: 'Platform-specific content roadmaps with clear reasoning behind every recommendation.',
  },
];

/* ── Step data ── */

const steps = [
  {
    number: 1,
    title: 'Describe Your Business',
    description: 'Tell us what you do, who you serve, and what makes you different.',
  },
  {
    number: 2,
    title: 'AI Analyzes',
    description: 'Our intelligence engine researches your market, audience, and opportunities.',
  },
  {
    number: 3,
    title: 'Get Your Report',
    description: 'Receive a complete marketing intelligence report with clear, explained recommendations.',
  },
];

/* ── Arrow component ── */

const Arrow = () => (
  <svg width="32" height="16" viewBox="0 0 32 16" fill="none" className="flex-shrink-0 hidden md:block">
    <path d="M0 8H28M28 8L22 2M28 8L22 14" stroke="var(--text-muted)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/* ================================================ */

export default function Landing() {
  return (
    <div className="page-shell">
      {/* ════════════════════════════════════════════
          HERO
          ════════════════════════════════════════════ */}
      <section
        className="relative flex flex-col items-center justify-center text-center pt-[160px] pb-24 px-6"
        style={{
          background:
            'radial-gradient(ellipse 80% 60% at 50% -10%, rgba(0, 212, 170, 0.08) 0%, transparent 60%)',
        }}
      >
        <h1
          className="max-w-[800px] mx-auto leading-[1.05] font-bold"
          style={{
            fontSize: 'clamp(2.25rem, 6vw, 4rem)',
            background: 'linear-gradient(135deg, #F1F5F9 0%, #00D4AA 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
          }}
        >
          Your AI Chief Marketing Officer
        </h1>

        <p
          className="mt-6 max-w-[640px] mx-auto text-lg leading-relaxed"
          style={{ color: 'var(--text-secondary)' }}
        >
          Research markets. Understand customers. Predict opportunities.
          Every recommendation explained.
        </p>

        <div className="mt-8">
          <a href="/app">
            <Button variant="primary" size="lg">
              ✦ Try the Intelligence Demo
            </Button>
          </a>
        </div>

        <p className="mt-3 text-xs" style={{ color: 'var(--text-muted)' }}>
          No sign-up required · Free
        </p>
      </section>

      {/* ════════════════════════════════════════════
          FEATURES
          ════════════════════════════════════════════ */}
      <section id="features" className="py-24 px-6 max-w-[1200px] mx-auto">
        <div className="text-center mb-16">
          <h2
            className="text-center"
            style={{
              fontSize: 'clamp(1.75rem, 4vw, 3rem)',
              fontWeight: 700,
              lineHeight: 1.1,
              color: 'var(--text-primary)',
              letterSpacing: '-0.02em',
            }}
          >
            Built for Growth
          </h2>
          <p
            className="mt-3 text-base"
            style={{ color: 'var(--text-secondary)' }}
          >
            Everything you need to understand your market and create content that converts.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {features.map((f, i) => (
            <GlassPanel key={i} interactive className="text-center flex flex-col items-center">
              <div className="mb-4">{f.icon}</div>
              <h3
                className="mb-2"
                style={{
                  fontSize: '1.25rem',
                  fontWeight: 600,
                  lineHeight: 1.35,
                  color: 'var(--text-primary)',
                }}
              >
                {f.title}
              </h3>
              <p
                className="text-base leading-relaxed"
                style={{ color: 'var(--text-secondary)' }}
              >
                {f.description}
              </p>
            </GlassPanel>
          ))}
        </div>
      </section>

      {/* ════════════════════════════════════════════
          HOW IT WORKS
          ════════════════════════════════════════════ */}
      <section id="how-it-works" className="py-24 px-6 max-w-[1200px] mx-auto">
        <h2
          className="text-center mb-16"
          style={{
            fontSize: 'clamp(1.75rem, 4vw, 3rem)',
            fontWeight: 700,
            lineHeight: 1.1,
            color: 'var(--text-primary)',
            letterSpacing: '-0.02em',
          }}
        >
          How It Works
        </h2>

        <div className="flex flex-col md:flex-row items-center md:items-start justify-center gap-4 md:gap-12">
          {steps.map((step, i) => (
            <React.Fragment key={i}>
              <div className="flex flex-col items-center text-center max-w-[220px]">
                {/* Number circle */}
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center font-semibold text-base mb-4"
                  style={{
                    backgroundColor: 'var(--accent-primary)',
                    color: '#060B14',
                  }}
                >
                  {step.number}
                </div>
                <h4
                  className="mb-2"
                  style={{
                    fontSize: '1.125rem',
                    fontWeight: 500,
                    lineHeight: 1.4,
                    color: 'var(--text-primary)',
                  }}
                >
                  {step.title}
                </h4>
                <p
                  className="text-sm leading-relaxed"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {step.description}
                </p>
              </div>
              {i < steps.length - 1 && <Arrow />}
            </React.Fragment>
          ))}
        </div>
      </section>

      {/* ════════════════════════════════════════════
          CTA SECTION
          ════════════════════════════════════════════ */}
      <section
        className="py-16 px-6"
        style={{ backgroundColor: 'var(--bg-elevated)' }}
      >
        <GlassPanel elevated accent className="max-w-[700px] mx-auto text-center">
          <h2
            className="mb-4"
            style={{
              fontSize: '1.5rem',
              fontWeight: 600,
              lineHeight: 1.3,
              color: 'var(--text-primary)',
            }}
          >
            Ready to grow smarter?
          </h2>
          <p
            className="mb-8 text-base leading-relaxed"
            style={{ color: 'var(--text-secondary)' }}
          >
            Join businesses using AI to understand their markets and create
            content that converts.
          </p>
          <a href="/app">
            <Button variant="primary" size="lg">
              ✦ Start Free Intelligence Demo
            </Button>
          </a>
        </GlassPanel>
      </section>

      {/* ════════════════════════════════════════════
          FOOTER
          ════════════════════════════════════════════ */}
      <footer
        className="py-8 px-6"
        style={{ borderTop: '1px solid var(--border-subtle)' }}
      >
        <div className="max-w-[1200px] mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          {/* Logo */}
          <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
            <span style={{ color: 'var(--accent-primary)' }}>◇</span> Evermine SellAI
          </span>

          {/* Center links */}
          <div className="flex items-center gap-4 text-xs" style={{ color: 'var(--text-muted)' }}>
            <a href="#" className="hover:text-text-secondary transition-colors duration-150" style={{ color: 'inherit', textDecoration: 'none' }}>
              Privacy
            </a>
            <span>·</span>
            <a href="#" className="hover:text-text-secondary transition-colors duration-150" style={{ color: 'inherit', textDecoration: 'none' }}>
              Terms
            </a>
          </div>

          {/* Copyright */}
          <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
            © 2026
          </span>
        </div>
      </footer>
    </div>
  );
}
