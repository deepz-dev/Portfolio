import { Layout } from '@/components/layout/Layout';
import { Hero } from '@/components/sections/Hero';

export interface HomeProps {
  className?: string;
}

export function Home({ className }: HomeProps) {
  return (
    <Layout className={className}>
      <Hero />
    </Layout>
  );
}
