import { useState } from 'react';
import { useSound } from '@/hooks/useSound';
import { Container } from '@/components/ui/Container';
import { ExperienceCard } from '@/components/ui/ExperienceCard';
import { GithubContributions } from '@/components/ui/GithubContributions';
import { experience } from '@/data/experience';
import '@/styles/work-experience.css';

export function WorkExperience() {
  const [open, setOpen] = useState(true);
  const { playTap } = useSound();
  function toggle() {
    setOpen(current => !current);
    playTap(open ? 'collapse' : 'expand');
  }

  return (
    <section id="work" className="work-section" aria-labelledby="work-heading" tabIndex={-1}>
      <Container className="work-interior">
        <header className="work-heading" data-enter="heading">
          <h2 className="work-display" id="work-heading">Work Experience</h2>
          <span className="micro">Experience</span>
        </header>
        <div className="work-grid">
          <div className="experience-list">
            {experience.map(entry => (
              <div key={entry.id} data-enter="body">
                <ExperienceCard experience={entry} open={open} onToggle={toggle} />
              </div>
            ))}
          </div>
          <div data-enter="detail">
            <GithubContributions open={open} onToggle={toggle} />
          </div>
        </div>
      </Container>
    </section>
  );
}
