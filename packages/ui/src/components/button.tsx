import * as React from 'react';
import { cn } from './badge';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'outline' | 'danger';
  size?: 'sm' | 'md' | 'lg' | 'icon';
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', children, ...props }, ref) => {
    const variantStyles = {
      primary: 'bg-emerald-700 hover:bg-emerald-600 text-white shadow-xs active:scale-[0.98]',
      secondary: 'bg-zinc-800 hover:bg-zinc-700 text-zinc-100 border border-white/10 active:scale-[0.98]',
      ghost: 'hover:bg-white/5 text-zinc-300 hover:text-white',
      outline: 'border border-white/10 hover:border-emerald-500/40 text-zinc-200 hover:bg-emerald-500/10',
      danger: 'bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30',
    };

    const sizeStyles = {
      sm: 'px-2.5 py-1 text-xs rounded-lg gap-1.5',
      md: 'px-4 py-2 text-xs sm:text-sm rounded-xl gap-2',
      lg: 'px-6 py-2.5 text-sm font-semibold rounded-2xl gap-2.5',
      icon: 'p-2 rounded-xl',
    };

    return (
      <button
        ref={ref}
        className={cn(
          'inline-flex items-center justify-center font-medium transition-all cursor-pointer disabled:opacity-50 disabled:pointer-events-none',
          variantStyles[variant],
          sizeStyles[size],
          className
        )}
        {...props}
      >
        {children}
      </button>
    );
  }
);

Button.displayName = 'Button';
