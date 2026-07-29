import React from 'react';

/**
 * GlassPanel — foundational glassmorphism container.
 *
 * Props:
 *   - elevated: increases blur + darkens bg
 *   - accent: teal-tinted border + subtle glow
 *   - interactive: adds hover lift effect
 *   - noPadding: removes default 24px padding
 *   - dense: reduces padding to 16px
 *   - className: additional classes
 */
export default function GlassPanel({
  children,
  elevated = false,
  accent = false,
  interactive = false,
  noPadding = false,
  dense = false,
  className = '',
  ...rest
}) {
  const base = 'glass-panel';
  const mods = [
    elevated ? 'glass-panel-elevated' : '',
    accent ? 'glass-panel-accent' : '',
    interactive ? 'glass-panel-interactive' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const padding = noPadding ? '' : dense ? 'p-4' : 'p-6';

  return (
    <div className={`${base} ${mods} ${padding} ${className}`} {...rest}>
      {children}
    </div>
  );
}
