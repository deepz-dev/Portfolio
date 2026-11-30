import type { ReactNode } from 'react';
import { ControlsDock } from '@/components/layout/ControlsDock';
import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/layout/Navbar';

export interface LayoutProps {
  children?: ReactNode;
  className?: string;
}

export function Layout({ children, className }: LayoutProps) {
  return (
    <div className={className}>
      <ControlsDock />
      <Navbar />
      <main>{children}</main>
      <Footer />
    </div>
  );
}
