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
        'rounded-surface border border-border bg-surface p-6 text-text',
        className
      )}
    >
      {children}
    </div>
  );
}

