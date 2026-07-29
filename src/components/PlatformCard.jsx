import React from 'react';
import { Camera, Briefcase, Music } from 'lucide-react';
import GlassPanel from './GlassPanel';
import ConfidenceBadge from './ConfidenceBadge';
import ReasoningAccordion from './ReasoningAccordion';

const PLATFORM_ICONS = {
  instagram: Camera,
  linkedin: Briefcase,
  tiktok: Music,
};

/**
 * PlatformCard — recommendation card for a single platform.
 *
 * Props:
 *   - platform: string (e.g. "Instagram", "LinkedIn", "TikTok")
 *   - icon: string key for icon lookup
 *   - strategy: content strategy text
 *   - frequency: recommended posting frequency
 *   - format: recommended content formats
 *   - confidence: number 0-100
 *   - reasoning: { factors: [...] }
 */
export default function PlatformCard({
  platform,
  icon,
  strategy,
  frequency,
  format,
  confidence,
  reasoning,
}) {
  const IconComponent = PLATFORM_ICONS[icon] || Instagram;

  return (
    <GlassPanel className="flex flex-col gap-3">
      {/* Header */}
      <div className="flex items-center gap-2.5">
        <IconComponent size={24} style={{ color: 'var(--text-primary)' }} />
        <h3 className="text-lg font-semibold m-0" style={{ color: 'var(--text-primary)' }}>
          {platform}
        </h3>
      </div>

      {/* Content Strategy */}
      <div>
        <span className="text-xs font-medium uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
          Content Strategy
        </span>
        <p className="text-sm mt-1 leading-relaxed" style={{ color: 'var(--text-primary)' }}>
          {strategy}
        </p>
      </div>

      {/* Frequency */}
      <div className="flex gap-4">
        <div>
          <span className="text-xs font-medium uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
            Frequency
          </span>
          <p className="text-sm mt-0.5" style={{ color: 'var(--text-secondary)' }}>
            {frequency}
          </p>
        </div>
        <div>
          <span className="text-xs font-medium uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
            Format
          </span>
          <p className="text-sm mt-0.5" style={{ color: 'var(--text-secondary)' }}>
            {format}
          </p>
        </div>
      </div>

      {/* Confidence + Reasoning */}
      <div className="flex flex-col gap-2 mt-auto pt-2 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
        <ConfidenceBadge score={confidence} />
        {reasoning?.factors && (
          <ReasoningAccordion factors={reasoning.factors} />
        )}
      </div>
    </GlassPanel>
  );
}
