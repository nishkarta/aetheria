'use client';

import React from 'react';

interface TagPillProps {
  label: string;
  onClick?: () => void;
  isActive?: boolean;
  className?: string;
}

export const TagPill: React.FC<TagPillProps> = ({
  label,
  onClick,
  isActive = false,
  className = '',
}) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`text-xs px-2.5 py-1 rounded-xl transition-all font-medium border cursor-pointer select-none ${
        isActive
          ? 'bg-[var(--accent)] text-[var(--accent-contrast)] border-[var(--accent)] shadow-xs'
          : 'bg-[var(--tag-bg)] text-[var(--tag-text)] border-[var(--border-subtle)] hover:border-[var(--accent)]'
      } ${className}`}
    >
      {label.startsWith('#') ? label : `#${label}`}
    </button>
  );
};
