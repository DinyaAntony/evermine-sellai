import React from 'react';
import { ChevronDown } from 'lucide-react';

/**
 * ReasoningAccordion — expandable "Why?" section showing the reasoning
 * behind an AI recommendation. This is the key differentiator.
 *
 * Props:
 *   - factors: array of { factor, weight, detail }
 *   - summary: optional summary text shown above factors
 *   - className: additional classes
 */
export default function ReasoningAccordion({ factors = [], summary, className = '' }) {
  const [expanded, setExpanded] = React.useState(false);

  return (
    <div className={className}>
      {/* Trigger */}
      <button
        onClick={() => setExpanded((prev) => !prev)}
        className="inline-flex items-center gap-1.5 text-sm cursor-pointer bg-transparent border-none p-0 transition-colors duration-150"
        style={{ color: 'var(--text-accent)' }}
      >
        <span>Why?</span>
        <ChevronDown
          size={14}
          style={{
            transform: expanded ? 'rotate(180deg)' : 'rotate(0deg)',
            transition: 'transform 250ms var(--ease-out)',
          }}
        />
      </button>

      {/* Content */}
      <div
        style={{
          maxHeight: expanded ? '600px' : '0px',
          overflow: 'hidden',
          transition: 'max-height 250ms var(--ease-out)',
        }}
      >
        <div
          className="mt-3 rounded-[10px] p-4"
          style={{
            background: 'rgba(15, 23, 42, 0.3)',
            borderTop: '1px solid var(--border-subtle)',
          }}
        >
          {summary && (
            <p className="text-sm mb-3 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              {summary}
            </p>
          )}

          {factors.length > 0 && (
            <>
              <p
                className="text-xs mb-2 font-medium"
                style={{ color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}
              >
                Confidence factors
              </p>
              <ul className="list-none p-0 m-0 flex flex-col gap-1.5">
                {factors.map((f, i) => (
                  <li
                    key={i}
                    className="flex items-center gap-2 text-sm"
                    style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}
                  >
                    <span style={{ color: 'var(--text-accent)' }}>+</span>
                    <span style={{ color: 'var(--text-secondary)' }}>{f.factor}</span>
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>
                      ({f.weight}%)
                    </span>
                    {f.detail && (
                      <span className="hidden sm:inline" style={{ color: 'var(--text-muted)', fontSize: '0.7rem' }}>
                        — {f.detail}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
