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
