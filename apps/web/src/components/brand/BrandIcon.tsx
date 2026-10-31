'use client';

import React from 'react';

interface BrandIconProps {
  size?: number | string;
  className?: string;
  variant?: 'neutral' | 'accent';
  showWaves?: boolean;
}

export const BrandIcon: React.FC<BrandIconProps> = ({
  size = 36,
  className = '',
  variant = 'neutral',
  showWaves = true,
}) => {
  const isNeutral = variant === 'neutral';

  return (
    <div
      style={{
        width: typeof size === 'number' ? `${size}px` : size,
        height: typeof size === 'number' ? `${size}px` : size,
      }}
      className={`relative inline-flex items-center justify-center shrink-0 rounded-2xl overflow-hidden select-none transition-transform duration-200 active:scale-95 ${
        isNeutral ? 'bg-[#161816]' : 'bg-[var(--accent)] text-[var(--accent-contrast)]'
      } ${className}`}
      aria-label="Aetheria Brand Icon"
    >
      <svg
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full p-[14%]"
      >
        {/* Subtle Concentric Zen Waves */}
        {showWaves && (
          <>
            <circle
              cx="50"
              cy="50"
              r="46"
              stroke={isNeutral ? '#FAF6EE' : 'currentColor'}
              strokeOpacity={isNeutral ? 0.08 : 0.12}
              strokeWidth="1.2"
              fill="none"
            />
            <circle
              cx="50"
              cy="50"
              r="33"
              stroke={isNeutral ? '#FAF6EE' : 'currentColor'}
              strokeOpacity={isNeutral ? 0.14 : 0.18}
              strokeWidth="1.2"
              fill="none"
            />
            <circle
              cx="50"
              cy="50"
              r="20"
              stroke={isNeutral ? '#FAF6EE' : 'currentColor'}
              strokeOpacity={isNeutral ? 0.22 : 0.26}
              strokeWidth="1"
              fill="none"
            />
          </>
        )}

        {/* Secondary Diagonals (Mindful Echoes) */}
        <circle
          cx="30"
          cy="30"
          r="1.2"
          fill={isNeutral ? '#FAF6EE' : 'currentColor'}
          fillOpacity={isNeutral ? 0.45 : 0.5}
        />
        <circle
          cx="70"
          cy="30"
          r="1.2"
          fill={isNeutral ? '#FAF6EE' : 'currentColor'}
          fillOpacity={isNeutral ? 0.45 : 0.5}
        />
        <circle
          cx="30"
          cy="70"
          r="1.2"
          fill={isNeutral ? '#FAF6EE' : 'currentColor'}
          fillOpacity={isNeutral ? 0.45 : 0.5}
        />
        <circle
          cx="70"
          cy="70"
          r="1.2"
          fill={isNeutral ? '#FAF6EE' : 'currentColor'}
          fillOpacity={isNeutral ? 0.45 : 0.5}
        />

        {/* Warm Ivory Celestial Sparkle Star Emblem */}
        <path
          d="M 50 16 C 50 35 41 50 22 50 C 41 50 50 65 50 84 C 50 65 59 50 78 50 C 59 50 50 35 50 16 Z"
          fill={isNeutral ? '#F8F6F0' : 'currentColor'}
        />

        {/* Golden-Ivory Core Center */}
        <circle cx="50" cy="50" r="3.2" fill={isNeutral ? '#FFFFFF' : 'currentColor'} />
        {isNeutral && <circle cx="50" cy="50" r="1.6" fill="#FAF6EE" />}
      </svg>
    </div>
  );
};
