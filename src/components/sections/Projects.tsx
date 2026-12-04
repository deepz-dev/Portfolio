import { Container } from '@/components/ui/Container';
import { CoverflowCarousel } from '@/components/ui/coverflow-carousel';
import { projects } from '@/data/projects';
import { cn } from '@/lib/utils';
import '@/styles/projects.css';

export interface ProjectsProps {
  className?: string;
}

export function Projects({ className }: ProjectsProps) {
  if (!projects.length) return null;

  return (
    <section id="projects" className={cn('projects-section', className)} aria-labelledby="projects-heading" tabIndex={-1}>
      <Container className="projects-interior">
        <header className="work-heading">
          <h2 className="work-display" id="projects-heading">Projects</h2>
        </header>
        <CoverflowCarousel items={projects} />
      </Container>
    </section>
  );
}
