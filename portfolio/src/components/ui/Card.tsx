import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export interface CardProps {
  children: ReactNode;
  className?: string;
}

export function Card({ children, className }: CardProps) {
  return (
    <div
      className={cn(
        'rounded-xl border border-border bg-surface p-6 text-text shadow-[0_0_32px_-16px_var(--glow)]',
        className
      )}
    >
      {children}
    </div>
  );
}
