import React from 'react';

/**
 * AIThinkingIndicator — shown while the AI processes the user's input.
 *
 * Features:
 *   - Pulsing teal diamond icon (48px)
 *   - "Analyzing your business..." text
 *   - Cycling subtitle dots
 *   - Centered in output area
 */
export default function AIThinkingIndicator() {
  const [dotCount, setDotCount] = React.useState(0);

  React.useEffect(() => {
    const interval = setInterval(() => {
      setDotCount((prev) => (prev + 1) % 4);
    }, 500);
    return () => clearInterval(interval);
  }, []);

  const subtitles = [
    'Researching markets',
    'Understanding customers',
    'Building strategy',
  ];

  return (
    <div
      className="flex flex-col items-center justify-center py-16 px-8"
    >
      {/* Pulsing diamond */}
      <div
        style={{
          animation: 'pulse-glow 2s ease-in-out infinite',
          fontSize: 48,
          color: 'var(--accent-primary)',
          lineHeight: 1,
          marginBottom: 24,
        }}
      >
        ◇
      </div>

      {/* Main text */}
      <p
        className="text-lg font-medium mb-3"
        style={{ color: 'var(--text-primary)' }}
      >
        Analyzing your business
        <span style={{ display: 'inline-block', width: 24, textAlign: 'left' }}>
          {'.'.repeat(dotCount)}
        </span>
      </p>

      {/* Cycling subtitle */}
      <p
        className="text-sm"
        style={{
          color: 'var(--text-secondary)',
          transition: 'opacity 300ms ease',
        }}
      >
        {subtitles[dotCount % subtitles.length]}...
      </p>
    </div>
  );
}
