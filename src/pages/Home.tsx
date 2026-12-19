import { useLayoutEffect } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';
import { Layout } from '@/components/layout/Layout';
import { Footer } from '@/components/layout/Footer';
import { Hero } from '@/components/sections/Hero';
import { OnRepeatOrbit } from '@/components/sections/OnRepeatOrbit';
import { Projects } from '@/components/sections/Projects';
import { Skills } from '@/components/sections/Skills';
import { WorkExperience } from '@/components/sections/WorkExperience';
import { projectListKey, projectListPosition } from '@/lib/projectScroll';

export interface HomeProps {
  className?: string;
}

export function Home({ className }: HomeProps) {
  const { hash, key, state } = useLocation();
  const navigationType = useNavigationType();
  useLayoutEffect(() => {
    const restored = projectListPosition(projectListKey(state) ?? (navigationType === 'POP' ? key : undefined));
    if (restored !== undefined) {
      document.getElementById('projects')?.focus({ preventScroll: true });
      window.scrollTo({ top: restored, behavior: 'instant' });
      return;
    }
    if (hash === '#top') {
      document.getElementById('top')?.focus({ preventScroll: true });
      window.scrollTo({ top: 0 });
      return;
    }
    if (hash !== '#work' && hash !== '#projects' && hash !== '#skills' && hash !== '#on-repeat' && hash !== '#contact') return;
    const section = document.getElementById(hash.slice(1));
    section?.focus({ preventScroll: true });
    section?.scrollIntoView({ block: 'start' });
  }, [hash, key, navigationType, state]);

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
