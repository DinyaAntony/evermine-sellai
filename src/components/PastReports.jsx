import React from 'react';
import GlassPanel from './GlassPanel';

/**
 * PastReports — list of previous reports in a glass panel.
 *
 * Props:
 *   - reports: Array of { id, input_description, created_at }
 *   - onSelect: called with report id when a report is clicked
 *   - loading: whether reports are being fetched
 */
export default function PastReports({ reports, onSelect, loading }) {
  if (loading) {
    return (
      <GlassPanel dense>
        <p className="text-xs m-0" style={{ color: 'var(--text-muted)' }}>
          Loading past reports...
        </p>
      </GlassPanel>
    );
  }

  if (!reports || reports.length === 0) {
    return (
      <GlassPanel dense>
        <p className="text-xs m-0" style={{ color: 'var(--text-muted)' }}>
          No past reports yet. Generate your first report to see it here.
        </p>
      </GlassPanel>
    );
  }

  const formatDate = (dateStr) => {
    const d = new Date(dateStr);
    const now = new Date();
    const diffMs = now - d;
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffDays === 0) {
      return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays}d ago`;

    return d.toLocaleDateString([], { month: 'short', day: 'numeric' });
  };

  const truncate = (text, maxLen = 60) => {
    if (text.length <= maxLen) return text;
    return text.substring(0, maxLen).trimEnd() + '…';
  };

  return (
    <GlassPanel dense>
      <h3
        className="text-sm font-semibold mb-3"
        style={{ color: 'var(--text-primary)' }}
      >
        Past Reports
      </h3>

      <div className="flex flex-col gap-0">
        {reports.map((r, i) => (
          <button
            key={r.id}
            onClick={() => onSelect(r.id)}
            className="w-full text-left bg-transparent border-none cursor-pointer px-2 py-2 -mx-2 rounded-[8px] transition-colors duration-150"
            style={{
              borderTop: i > 0 ? '1px solid var(--border-subtle)' : 'none',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.04)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'transparent';
            }}
          >
            <div className="flex items-center justify-between gap-2">
              <span
                className="text-xs leading-snug flex-1 min-w-0"
                style={{
                  color: 'var(--text-secondary)',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {truncate(r.input_description)}
              </span>
              <span
                className="text-[0.65rem] whitespace-nowrap flex-shrink-0"
                style={{ color: 'var(--text-muted)' }}
              >
                {formatDate(r.created_at)}
              </span>
            </div>
          </button>
        ))}
      </div>
    </GlassPanel>
  );
}
