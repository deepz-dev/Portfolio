import { Wall } from '@/components/ui/Wall';
import { Container } from '@/components/ui/Container';
import { cn } from '@/lib/utils';
import '@/styles/skills.css';

export interface SkillsProps {
  className?: string;
}

export function Skills({ className }: SkillsProps) {
  return <section id="skills" className={cn('skills-section', className)} aria-labelledby="skills-title" tabIndex={-1}>
    <Container className="skills-interior">
      <Wall />
    </Container>
  </section>;
}
