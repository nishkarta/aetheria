'use client';

import React from 'react';

interface BadgeProps {
  variant?: 'default' | 'accent' | 'security' | 'muted';
  children: React.ReactNode;
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  variant = 'default',
  children,
  className = '',
}) => {
  const variantStyles = {
    default: 'bg-[var(--bg-card)] text-[var(--text-main)] border border-[var(--border-subtle)]',
    accent: 'bg-[var(--accent-soft)] text-[var(--accent)] font-medium border border-[var(--accent)]/20',
    security: 'bg-emerald-500/10 text-emerald-400 font-mono border border-emerald-500/20',
    muted: 'bg-white/5 text-[var(--text-muted)] border border-white/5',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs shadow-2xs ${variantStyles[variant]} ${className}`}
    >
      {children}
    </span>
  );
};
