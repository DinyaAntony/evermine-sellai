import React from 'react';

/**
 * ConfidenceBadge — shows an AI confidence score with color-coded bar and dot.
 *
 * Props:
 *   - score: number (0-100)
 *   - showLabel: whether to show "Confidence:" label
 *   - className: additional classes
 *
 * Color logic:
 *   - >80% → green (#10B981)
 *   - 50-80% → amber (#F59E0B)
 *   - <50% → red (#EF4444)
 */
export default function ConfidenceBadge({ score, showLabel = true, className = '' }) {
  const clamped = Math.max(0, Math.min(100, score));

  const getColor = () => {
    if (clamped > 80) return 'var(--semantic-success)';
    if (clamped >= 50) return 'var(--semantic-warning)';
    return 'var(--semantic-error)';
  };

  const color = getColor();
  const [animated, setAnimated] = React.useState(false);

  React.useEffect(() => {
    // Trigger bar animation on mount
    const timer = setTimeout(() => setAnimated(true), 50);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div
      className={`inline-flex items-center gap-2 ${className}`}
      style={{ fontFamily: 'var(--font-mono)' }}
    >
      {showLabel && (
        <span className="text-xs text-text-muted font-normal" style={{ fontFamily: 'Inter, sans-serif' }}>
          Confidence:
        </span>
      )}

      {/* Bar */}
      <div
        className="relative rounded-full overflow-hidden"
        style={{
          width: 60,
          height: 6,
          background: 'rgba(255, 255, 255, 0.08)',
        }}
      >
        <div
          className="absolute inset-y-0 left-0 rounded-full"
          style={{
            width: animated ? `${clamped}%` : '0%',
            background: `linear-gradient(90deg, ${color}, ${color})`,
            transition: 'width 600ms var(--ease-out)',
          }}
        />
      </div>

      {/* Score */}
      <span
        className="text-sm font-semibold"
        style={{ color, fontFamily: 'var(--font-mono)' }}
      >
        {clamped}%
      </span>

      {/* Dot */}
      <span
        className="inline-block rounded-full"
        style={{
          width: 8,
          height: 8,
          backgroundColor: color,
        }}
      />
    </div>
  );
}
