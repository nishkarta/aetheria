import * as React from 'react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'accent' | 'security' | 'amber' | 'muted';
}

export const Badge: React.FC<BadgeProps> = ({
  className,
  variant = 'default',
  children,
  ...props
}) => {
  const variantStyles = {
    default: 'bg-zinc-800 text-zinc-300 border border-white/10',
    accent: 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20',
    security: 'bg-emerald-950/40 text-emerald-300 border border-emerald-500/30 font-mono text-[10px]',
    amber: 'bg-amber-500/15 text-amber-300 border border-amber-500/30',
    muted: 'bg-zinc-800/50 text-zinc-400 border border-white/5',
  };

  return (
    <div
      className={cn(
        'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium transition-colors',
        variantStyles[variant],
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
};
