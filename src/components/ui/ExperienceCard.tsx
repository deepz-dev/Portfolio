import { useId, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import type { PortfolioExperience } from '@/data/experience';
import { useSound } from '@/hooks/useSound';

interface ExperienceCardProps {
  experience: PortfolioExperience;
  defaultOpen?: boolean;
}

export function ExperienceCard({ experience, defaultOpen = false }: ExperienceCardProps) {
  const [open, setOpen] = useState(defaultOpen);
  const [logoFailed, setLogoFailed] = useState(false);
  const id = useId();
  const { playTap } = useSound();

  return (
    <article className="work-card">
      <h3>
        <button
          className="experience-toggle"
          type="button"
          id={`${id}-heading`}
          aria-expanded={open}
          aria-controls={`${id}-details`}
          onClick={() => {
            setOpen(value => !value);
            playTap(open ? 'collapse' : 'expand');
          }}
        >
          <span className="experience-logo" aria-hidden="true">
            {logoFailed ? experience.company[0] : (
              <img src={experience.logo} width={48} height={48} alt="" loading="lazy"
                onError={() => setLogoFailed(true)} />
            )}
          </span>
          <span className="experience-identity">
            <span className="work-display experience-company">{experience.company}</span>
            <span className="experience-role">
              {experience.role}{experience.location && ` (${experience.location})`}
            </span>
          </span>
          <span className="micro experience-dates">{experience.startDate} – {experience.endDate ?? 'Present'}</span>
          <ChevronDown className="experience-chevron" size={16} aria-hidden="true" />
        </button>
      </h3>
      <div className="experience-collapse" data-open={open} id={`${id}-details`} aria-hidden={!open}>
        <div className="experience-collapse-inner">
          <div className="experience-details">
            <ul className="experience-points" role="list">
              {experience.highlights.map(bullet => (
                <li key={bullet}><span aria-hidden="true">+</span>{bullet}</li>
              ))}
            </ul>
            <ul className="experience-tags" aria-label="Technologies" role="list">
              {experience.tags.map(tag => <li key={tag} className="micro">{tag}</li>)}
            </ul>
          </div>
        </div>
      </div>
    </article>
  );
}
