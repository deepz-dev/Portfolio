import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Layout } from '@/components/layout/Layout';
import { Footer } from '@/components/layout/Footer';
import { Hero } from '@/components/sections/Hero';
import { OnRepeatOrbit } from '@/components/sections/OnRepeatOrbit';
import { Projects } from '@/components/sections/Projects';
import { Skills } from '@/components/sections/Skills';
import { WorkExperience } from '@/components/sections/WorkExperience';

export interface HomeProps {
  className?: string;
}

export function Home({ className }: HomeProps) {
  const { hash, key } = useLocation();
  useEffect(() => {
    if (hash !== '#work' && hash !== '#projects' && hash !== '#skills' && hash !== '#on-repeat' && hash !== '#contact') return;
    const section = document.getElementById(hash.slice(1));
    section?.focus({ preventScroll: true });
    section?.scrollIntoView({ block: 'start' });
  }, [hash, key]);

  return (
    <Layout className={className} footer={<Footer />}>
      {replayKey => (
        <>
          <Hero replayKey={replayKey} />
          <WorkExperience />
          <Skills />
          <Projects />
          <OnRepeatOrbit />
        </>
      )}
    </Layout>
  );
}
