import { BottomBar } from './BottomBar';
import { useState, type ReactNode } from 'react';

export interface LayoutProps {
  children?: ReactNode;
  className?: string;
}

export function Layout({ children, className }: LayoutProps) {
  const [replay, setReplay] = useState(0);
  return (
    <div className={className}>
      <main key={replay}>{children}</main>
      <BottomBar onReplay={() => setReplay(value => value + 1)} />
    </div>
  );
}
