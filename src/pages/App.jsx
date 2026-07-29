import React from 'react';
import GlassPanel from '../components/GlassPanel';
import Button from '../components/Button';
import ConfidenceBadge from '../components/ConfidenceBadge';
import ReasoningAccordion from '../components/ReasoningAccordion';
import PlatformCard from '../components/PlatformCard';
import AIThinkingIndicator from '../components/AIThinkingIndicator';
import AuthModal from '../components/AuthModal';
import BrandProfile from '../components/BrandProfile';
import PastReports from '../components/PastReports';

/**
 * Intelligence Demo App Page
 *
 * Two-panel layout:
 *   - Left: Intelligence Input (380px fixed on desktop)
 *   - Right: Intelligence Output (Report View)
 *
 * Auth-gated: shows AuthModal if no token found.
 */
export default function AppPage() {
  const [auth, setAuth] = React.useState(() => {
    const token = localStorage.getItem('evermine_token');
    const user = localStorage.getItem('evermine_user');
    if (token && user) {
      try {
        return { token, user: JSON.parse(user) };
      } catch {
        return null;
      }
    }
    return null;
  });

  const [inputMode, setInputMode] = React.useState('describe'); // 'describe' | 'url'
  const [description, setDescription] = React.useState('');
  const [url, setUrl] = React.useState('');
  const [loading, setLoading] = React.useState(false);
  const [report, setReport] = React.useState(null);
  const [error, setError] = React.useState('');

  // Brand memory state
  const [brand, setBrand] = React.useState(null);
  const [brandLoaded, setBrandLoaded] = React.useState(false);

  // Past reports state
  const [pastReports, setPastReports] = React.useState([]);
  const [pastReportsLoading, setPastReportsLoading] = React.useState(true);
  const [pastReportLoadingId, setPastReportLoadingId] = React.useState(null);

  // ── Fetch brand and past reports on auth ──
  React.useEffect(() => {
    if (!auth) return;

    const headers = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${auth.token}`,
    };

    // Fetch brand
    fetch('/api/intelligence/brand', { headers })
      .then((res) => res.json())
      .then((data) => {
        setBrand(data.brand);
        setBrandLoaded(true);
        // Pre-fill textarea with saved description
        if (data.brand?.description) {
          setDescription(data.brand.description);
        }
      })
      .catch(() => setBrandLoaded(true));

    // Fetch past reports
    setPastReportsLoading(true);
    fetch('/api/intelligence/reports', { headers })
      .then((res) => res.json())
      .then((data) => {
        setPastReports(data.reports || []);
        setPastReportsLoading(false);
      })
      .catch(() => setPastReportsLoading(false));
  }, [auth]);

  const handleAuth = ({ token, user }) => {
    setAuth({ token, user });
  };

  const handleLogout = () => {
    localStorage.removeItem('evermine_token');
    localStorage.removeItem('evermine_user');
    setAuth(null);
    setReport(null);
    setBrand(null);
    setPastReports([]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate based on mode
    if (inputMode === 'describe') {
      if (!description.trim() || description.trim().length < 10) {
        setError('Please describe your business in at least 10 characters.');
        return;
      }
    } else {
      if (!url.trim()) {
        setError('Please enter a URL to analyze.');
        return;
      }
      // Basic URL format check on the client side too
      try {
        const parsed = new URL(url.trim());
        if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
          setError('Please enter a valid URL starting with http:// or https://');
          return;
        }
      } catch {
        setError('Please enter a valid URL starting with http:// or https://');
        return;
      }
    }

    setError('');
    setLoading(true);
    setReport(null);

    // Simulate delay for realism
    const delay = 2000 + Math.random() * 2000;

    try {
      const endpoint = inputMode === 'url'
        ? '/api/intelligence/generate-from-url'
        : '/api/intelligence/generate';

      const body = inputMode === 'url'
        ? { url: url.trim() }
        : { description: description.trim() };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${auth.token}`,
        },
        body: JSON.stringify(body),
      });

      // Artificial delay so the user sees the thinking indicator
      await new Promise((r) => setTimeout(r, delay - 500 > 0 ? delay - 500 : 500));

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Failed to generate report');
        setLoading(false);
        return;
      }

      setReport(data);

      // Refresh brand (may have been auto-saved)
      fetch('/api/intelligence/brand', {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${auth.token}`,
        },
      })
        .then((r) => r.json())
        .then((d) => setBrand(d.brand))
        .catch(() => {});

      // Refresh past reports
      fetch('/api/intelligence/reports', {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${auth.token}`,
        },
      })
        .then((r) => r.json())
        .then((d) => setPastReports(d.reports || []))
        .catch(() => {});
    } catch (err) {
      setError('Network error. Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  // ── Handle past report click ──
  const handlePastReportSelect = async (id) => {
    setPastReportLoadingId(id);
    try {
      const res = await fetch(`/api/intelligence/reports/${id}`, {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${auth.token}`,
        },
      });
      const data = await res.json();
      if (res.ok) {
        setReport(data);
        setDescription(data.input_description || '');
      }
    } catch {
      // silently fail
    } finally {
      setPastReportLoadingId(null);
    }
  };

  // ── Handle re-analyze ──
  const handleReanalyze = () => {
    if (brand?.description) {
      setDescription(brand.description);
    }
    // Scroll to textarea
    const textarea = document.querySelector('textarea');
    if (textarea) textarea.focus();
  };

  // ── Not authenticated: show auth modal ──
  if (!auth) {
    return <AuthModal onAuth={handleAuth} />;
  }

  // ── Authenticated: show the intelligence demo ──
  return (
    <div className="page-shell min-h-screen">
      {/* Top bar with logout */}
      <div
        className="fixed top-0 z-40 w-full h-14 flex items-center px-6"
        style={{
          background: 'rgba(15, 23, 42, 0.55)',
          backdropFilter: 'blur(16px) saturate(120%)',
          WebkitBackdropFilter: 'blur(16px) saturate(120%)',
          borderBottom: '1px solid var(--border-subtle)',
        }}
      >
        <a href="/" className="flex items-center gap-2 text-lg font-semibold no-underline" style={{ color: 'var(--text-primary)' }}>
          <span style={{ color: 'var(--accent-primary)' }}>◇</span>
          <span>Evermine</span>
        </a>
        <div className="ml-auto flex items-center gap-4">
          <span className="text-sm" style={{ color: 'var(--text-muted)' }}>
            {auth.user.email}
          </span>
          <button
            onClick={handleLogout}
            className="btn-ghost btn-sm"
          >
            Sign Out
          </button>
        </div>
      </div>

      {/* Main content */}
      <div
        className="pt-14 flex flex-col lg:flex-row gap-6 px-6 lg:px-12 py-8 max-w-[1400px] mx-auto min-h-screen"
      >
        {/* ── LEFT PANEL: Intelligence Input ── */}
        <div className="lg:w-[380px] lg:min-w-[380px] lg:sticky lg:top-[88px] lg:self-start">
          {/* Brand Profile */}
          {brandLoaded && (
            <BrandProfile
              brand={brand}
              onReanalyze={handleReanalyze}
              defaultOpen={!!brand}
            />
          )}

          <GlassPanel>
            <h2
              className="text-lg font-semibold mb-4"
              style={{ color: 'var(--text-primary)' }}
            >
              Describe Your Business
            </h2>

            {/* ── Mode toggle pills ── */}
            <div className="flex gap-2 mb-4">
              <button
                type="button"
                onClick={() => { setInputMode('describe'); setError(''); }}
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium transition-all duration-200"
                style={{
                  background: inputMode === 'describe'
                    ? 'rgba(0, 212, 170, 0.18)'
                    : 'rgba(255, 255, 255, 0.05)',
                  border: inputMode === 'describe'
                    ? '1px solid rgba(0, 212, 170, 0.40)'
                    : '1px solid rgba(255, 255, 255, 0.10)',
                  color: inputMode === 'describe'
                    ? 'var(--accent-primary)'
                    : 'var(--text-muted)',
                }}
              >
                ✎ Describe
              </button>
              <button
                type="button"
                onClick={() => { setInputMode('url'); setError(''); }}
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium transition-all duration-200"
                style={{
                  background: inputMode === 'url'
                    ? 'rgba(0, 212, 170, 0.18)'
                    : 'rgba(255, 255, 255, 0.05)',
                  border: inputMode === 'url'
                    ? '1px solid rgba(0, 212, 170, 0.40)'
                    : '1px solid rgba(255, 255, 255, 0.10)',
                  color: inputMode === 'url'
                    ? 'var(--accent-primary)'
                    : 'var(--text-muted)',
                }}
              >
                🔗 URL
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              {/* ── Describe mode: textarea ── */}
              {inputMode === 'describe' && (
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="e.g., We are a sustainable coffee brand selling DTC organic beans..."
                  className="w-full rounded-[10px] px-[14px] py-4 text-[0.938rem] leading-relaxed transition-colors duration-200 outline-none resize-y"
                  style={{
                    minHeight: 160,
                    background: 'rgba(15, 23, 42, 0.45)',
                    backdropFilter: 'blur(12px)',
                    WebkitBackdropFilter: 'blur(12px)',
                    border: '1px solid rgba(255, 255, 255, 0.10)',
                    color: 'var(--text-primary)',
                    fontFamily: 'Inter, sans-serif',
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = 'rgba(0, 212, 170, 0.45)';
                    e.target.style.boxShadow = '0 0 0 3px rgba(0, 212, 170, 0.10)';
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = 'rgba(255, 255, 255, 0.10)';
                    e.target.style.boxShadow = 'none';
                  }}
                />
              )}

              {/* ── URL mode: URL input ── */}
              {inputMode === 'url' && (
                <div>
                  <input
                    type="url"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="Paste a website URL — your store, Amazon listing, LinkedIn page, etc."
                    className="w-full rounded-[10px] px-[14px] py-4 text-[0.938rem] leading-relaxed transition-colors duration-200 outline-none"
                    style={{
                      background: 'rgba(15, 23, 42, 0.45)',
                      backdropFilter: 'blur(12px)',
                      WebkitBackdropFilter: 'blur(12px)',
                      border: '1px solid rgba(255, 255, 255, 0.10)',
                      color: 'var(--text-primary)',
                      fontFamily: 'Inter, sans-serif',
                    }}
                    onFocus={(e) => {
                      e.target.style.borderColor = 'rgba(0, 212, 170, 0.45)';
                      e.target.style.boxShadow = '0 0 0 3px rgba(0, 212, 170, 0.10)';
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = 'rgba(255, 255, 255, 0.10)';
                      e.target.style.boxShadow = 'none';
                    }}
                  />
                  <p
                    className="text-xs mt-2 leading-relaxed"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    We&apos;ll analyze the page content to understand your business
                  </p>
                </div>
              )}

              {error && (
                <p className="text-sm mt-2" style={{ color: 'var(--semantic-error)' }}>
                  {error}
                </p>
              )}

              <Button
                variant="primary"
                size="md"
                className="w-full mt-4"
                type="submit"
                disabled={loading}
              >
                ✦ Generate Intelligence Report
              </Button>
            </form>

            <p
              className="text-xs text-center mt-3 leading-relaxed"
              style={{ color: 'var(--text-muted)' }}
            >
              AI analyzes your input to research markets &amp; understand customers
            </p>
          </GlassPanel>

          {/* Past Reports */}
          <div className="mt-4">
            <PastReports
              reports={pastReports}
              onSelect={handlePastReportSelect}
              loading={pastReportsLoading}
            />
          </div>
        </div>

        {/* ── RIGHT PANEL: Intelligence Output ── */}
        <div className="flex-1 min-w-0">
          {/* Loading state */}
          {loading && (
            <GlassPanel accent>
              <AIThinkingIndicator />
            </GlassPanel>
          )}

          {/* Past report loading overlay */}
          {pastReportLoadingId && !loading && (
            <GlassPanel accent>
              <AIThinkingIndicator />
            </GlassPanel>
          )}

          {/* Report */}
          {report && !loading && !pastReportLoadingId && (
            <div className="flex flex-col gap-6 animate-fade-up">
              {/* Report header */}
              <div>
                <h1
                  className="text-2xl font-semibold mb-1"
                  style={{ color: 'var(--text-primary)' }}
                >
                  Marketing Intelligence Report
                </h1>
                <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                  Generated for your business ·{' '}
                  {new Date(report.generatedAt).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </p>
              </div>

              {/* Summary */}
              {report.summary && (
                <GlassPanel>
                  <p
                    className="text-sm leading-relaxed m-0"
                    style={{ color: 'var(--text-secondary)' }}
                    dangerouslySetInnerHTML={{
                      __html: report.summary.replace(/\*\*(.*?)\*\*/g, '<strong style="color: var(--text-primary)">$1</strong>'),
                    }}
                  />
                </GlassPanel>
              )}

              {/* Industry + Audience grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Industry */}
                <GlassPanel>
                  <h3
                    className="text-base font-semibold mb-3"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    Industry Identified
                  </h3>
                  <p
                    className="text-lg font-medium mb-3"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {report.industry.name}
                  </p>
                  <ConfidenceBadge score={report.industry.confidence} />
                  {report.industry.factors && (
                    <ReasoningAccordion
                      className="mt-3"
                      factors={report.industry.factors}
                      summary={report.industry.marketNote}
                    />
                  )}
                </GlassPanel>

                {/* Audience */}
                <GlassPanel>
                  <h3
                    className="text-base font-semibold mb-3"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    Audience Analysis
                  </h3>
                  <div className="flex flex-col gap-2">
                    <div>
                      <span
                        className="text-xs font-medium uppercase tracking-wider"
                        style={{ color: 'var(--text-muted)' }}
                      >
                        Primary
                      </span>
                      <p className="text-sm mt-0.5" style={{ color: 'var(--text-primary)' }}>
                        {report.audience.primary}
                      </p>
                    </div>
                    <div>
                      <span
                        className="text-xs font-medium uppercase tracking-wider"
                        style={{ color: 'var(--text-muted)' }}
                      >
                        Secondary
                      </span>
                      <p className="text-sm mt-0.5" style={{ color: 'var(--text-primary)' }}>
                        {report.audience.secondary}
                      </p>
                    </div>
                    {report.audience.demographics && (
                      <div>
                        <span
                          className="text-xs font-medium uppercase tracking-wider"
                          style={{ color: 'var(--text-muted)' }}
                        >
                          Demographics
                        </span>
                        <p className="text-sm mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                          {report.audience.demographics}
                        </p>
                      </div>
                    )}
                  </div>
                </GlassPanel>
              </div>

              {/* Content Recommendations */}
              <div>
                <h2
                  className="text-xl font-semibold mb-4"
                  style={{ color: 'var(--text-primary)' }}
                >
                  Content Recommendations
                </h2>
                <div
                  className="grid gap-4"
                  style={{
                    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
                  }}
                >
                  {report.platforms.map((p) => (
                    <PlatformCard key={p.platform} {...p} />
                  ))}
                </div>
              </div>

              {/* Psychology Principles */}
              <GlassPanel>
                <h3
                  className="text-base font-semibold mb-4"
                  style={{ color: 'var(--text-primary)' }}
                >
                  Psychology Principles Applied
                </h3>
                <div className="flex flex-col gap-3">
                  {report.psychology.map((p, i) => (
                    <div key={i}>
                      <span
                        className="text-sm font-semibold"
                        style={{ color: 'var(--text-accent)' }}
                      >
                        {p.principle}
                      </span>
                      <p
                        className="text-sm mt-0.5 leading-relaxed m-0"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        {p.application}
                      </p>
                    </div>
                  ))}
                </div>
              </GlassPanel>
            </div>
          )}

          {/* Empty state */}
          {!report && !loading && !pastReportLoadingId && (
            <GlassPanel className="flex flex-col items-center justify-center py-20 text-center">
              <div
                className="text-6xl mb-6"
                style={{ color: 'var(--accent-primary)', opacity: 0.4 }}
              >
                ◇
              </div>
              <h3
                className="text-lg font-medium mb-2"
                style={{ color: 'var(--text-primary)' }}
              >
                Your Intelligence Report
              </h3>
              <p
                className="text-sm max-w-[400px] leading-relaxed"
                style={{ color: 'var(--text-secondary)' }}
              >
                Describe your business in the panel to the left and click
                "Generate Intelligence Report." The AI will analyze your
                business, research your market, and produce a complete
                marketing intelligence report with full transparency.
              </p>
            </GlassPanel>
          )}
        </div>
      </div>
    </div>
  );
}
