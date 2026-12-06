import React from 'react';

export function getRiskStyles(level) {
  switch (level) {
    case 'DANGER':
      return {
        text: 'text-red-400',
        bg: 'bg-red-500/15',
        border: 'border-red-500/40',
        dot: 'bg-red-500',
        glow: 'shadow-[0_0_24px_-4px_rgba(239,68,68,0.45)]',
        accentHex: '#EF4444',
      };
    case 'WARNING':
      return {
        text: 'text-amber-400',
        bg: 'bg-amber-500/15',
        border: 'border-amber-500/40',
        dot: 'bg-amber-400',
        glow: 'shadow-[0_0_24px_-4px_rgba(245,158,11,0.35)]',
        accentHex: '#F59E0B',
      };
    default:
      return {
        text: 'text-emerald-400',
        bg: 'bg-emerald-500/15',
        border: 'border-emerald-500/35',
        dot: 'bg-emerald-400',
        glow: 'shadow-[0_0_24px_-4px_rgba(16,185,129,0.3)]',
        accentHex: '#10B981',
      };
  }
}

export function ToleranceBadge({ tier }) {
  const styles =
    tier === 'Tolerant'
      ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
      : tier === 'Moderate'
      ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
      : 'bg-red-500/15 text-red-300 border-red-500/30';

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold tracking-wide border ${styles}`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full ${
          tier === 'Tolerant'
            ? 'bg-emerald-400'
            : tier === 'Moderate'
            ? 'bg-amber-400'
            : 'bg-red-400'
        }`}
      />
      {tier}
    </span>
  );
}
