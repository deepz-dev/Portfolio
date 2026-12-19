import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { useSound } from '@/hooks/useSound';
import { Container } from '@/components/ui/Container';
import { ExperienceCard } from '@/components/ui/ExperienceCard';
import { GithubContributions } from '@/components/ui/GithubContributions';
import { experience } from '@/data/experience';
import '@/styles/work-experience.css';

export function WorkExperience() {
  const reducedMotion = useReducedMotion();
  const [open, setOpen] = useState(true);
  const { playTap } = useSound();
  function toggle() {
    setOpen(current => !current);
    playTap(open ? 'collapse' : 'expand');
  }
  const reveal = (index: number) => ({
    initial: reducedMotion ? false as const : { opacity: 0, y: 14 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.12 },
    transition: { duration: reducedMotion ? 0 : 0.4, delay: reducedMotion ? 0 : index * 0.07 },
  });

  return (
    <section id="work" className="work-section" aria-labelledby="work-heading" tabIndex={-1}>
      <Container className="work-interior">
        <header className="work-heading">
          <h2 className="work-display" id="work-heading">Work Experience</h2>
          <span className="micro">Experience</span>
        </header>
        <div className="work-grid">
          <div className="experience-list">
            {experience.map((entry, index) => (
              <motion.div key={entry.id} {...reveal(index)}>
                <ExperienceCard experience={entry} open={open} onToggle={toggle} />
              </motion.div>
            ))}
          </div>
          <motion.div {...reveal(experience.length)}>
            <GithubContributions open={open} onToggle={toggle} />
          </motion.div>
        </div>
      </Container>
    </section>
  );
}
