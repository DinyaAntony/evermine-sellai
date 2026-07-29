import React from 'react';
import GlassPanel from './GlassPanel';
import Button from './Button';

/**
 * BrandProfile — collapsible glass panel showing saved brand info.
 *
 * Props:
 *   - brand: { name, description, industry, audience, tone } | null
 *   - onReanalyze: called when user clicks "Re-analyze" (pre-fills textarea)
 *   - defaultOpen: whether the panel starts expanded
 */
export default function BrandProfile({ brand, onReanalyze, defaultOpen = false }) {
  const [open, setOpen] = React.useState(defaultOpen);

  if (!brand) return null;

  return (
    <GlassPanel dense className="mb-4">
      {/* Toggle header */}
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between bg-transparent border-none cursor-pointer p-0 text-left"
        style={{ color: 'var(--text-primary)' }}
      >
        <div className="flex items-center gap-2">
          <span style={{ color: 'var(--accent-primary)', fontSize: '1rem' }}>◆</span>
          <span className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
            Brand Profile
          </span>
        </div>
        <span
          className="text-xs transition-transform duration-200"
          style={{
            color: 'var(--text-muted)',
            transform: open ? 'rotate(180deg)' : 'rotate(0deg)',
          }}
        >
          ▾
        </span>
      </button>

      {/* Collapsible content */}
      {open && (
        <div className="mt-3 flex flex-col gap-2 animate-fade-up">
          {/* Brand name */}
          {brand.name && (
            <div>
              <span
                className="text-[0.7rem] font-medium uppercase tracking-wider"
                style={{ color: 'var(--text-muted)' }}
              >
                Brand
              </span>
              <p className="text-sm mt-0.5 m-0" style={{ color: 'var(--text-primary)' }}>
                {brand.name}
              </p>
            </div>
          )}

          {/* Industry */}
          {brand.industry && (
            <div>
              <span
                className="text-[0.7rem] font-medium uppercase tracking-wider"
                style={{ color: 'var(--text-muted)' }}
              >
                Industry
              </span>
              <p className="text-sm mt-0.5 m-0" style={{ color: 'var(--text-primary)' }}>
                {brand.industry}
              </p>
            </div>
          )}

          {/* Audience */}
          {brand.audience && (
            <div>
              <span
                className="text-[0.7rem] font-medium uppercase tracking-wider"
                style={{ color: 'var(--text-muted)' }}
              >
                Audience
              </span>
              <p
                className="text-xs mt-0.5 m-0 leading-relaxed"
                style={{
                  color: 'var(--text-secondary)',
                  maxHeight: '3em',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  display: '-webkit-box',
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: 'vertical',
                }}
              >
                {brand.audience}
              </p>
            </div>
          )}

          {/* Re-analyze button */}
          <div className="mt-2">
            <Button variant="secondary" size="sm" onClick={onReanalyze} className="w-full">
              ↻ Re-analyze
            </Button>
          </div>
        </div>
      )}
    </GlassPanel>
  );
}
