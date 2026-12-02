import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export interface BadgeProps {
  children: ReactNode;
  className?: string;
}

export function Badge({ children, className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-2 rounded-control border border-border bg-accent-soft px-3 py-1 font-mono text-xs uppercase tracking-wider text-accent-ink',
        className
      )}
    >
      {children}
    </span>
  );
}
