import { WheelNavigation } from './WheelNavigation';
import { CursorGlyphs } from './CursorGlyphs';
import { useState, type ReactNode } from 'react';

export interface LayoutProps {
  children?: ReactNode | ((replayKey: number) => ReactNode);
  footer?: ReactNode;
  className?: string;
}

export function Layout({ children, footer, className }: LayoutProps) {
  const [replay, setReplay] = useState(0);
  return (
    <div className={className}>
      <CursorGlyphs />
      <main key={typeof children === 'function' ? undefined : replay}>
        {typeof children === 'function' ? children(replay) : children}
      </main>
      {footer}
      <WheelNavigation onReplay={() => setReplay(value => value + 1)} />
    </div>
  );
}
