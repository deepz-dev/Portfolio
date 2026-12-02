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
      <svg width="0" height="0" aria-hidden="true" className="absolute">
        <defs><filter id="liquid-glass" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.006 0.010" numOctaves="2" seed="7" result="noise"/>
          <feGaussianBlur in="noise" stdDeviation="2" result="soft"/>
          <feDisplacementMap in="SourceGraphic" in2="soft" scale="22" xChannelSelector="R" yChannelSelector="G"/>
        </filter></defs>
      </svg>
      <main key={replay}>{children}</main>
      <BottomBar onReplay={() => setReplay(value => value + 1)} />
    </div>
  );
}
