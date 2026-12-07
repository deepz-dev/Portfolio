import { useState } from 'react';
import type { Project } from '@/data/projects';

export function ProjectCover({ project, decorative = false }: { project: Project; decorative?: boolean }) {
  const [failed, setFailed] = useState(false);
  const alt = `${project.name} project preview`;

  return (
    <div className="case-cover" aria-hidden={decorative || undefined}>
      {project.cover && !failed ? (
        <img src={import.meta.env.BASE_URL + project.cover} alt={decorative ? '' : alt}
          width={1600} height={800} loading="lazy" decoding="async" onError={() => setFailed(true)} />
      ) : (
        <div className="case-cover-fallback" role={decorative ? undefined : 'img'}
          aria-label={decorative ? undefined : `${project.name} wordmark in a browser frame`}>
          <div className="case-cover-browser" aria-hidden="true">
            <span>● ● ●</span>
            <strong className="work-display">{project.name}</strong>
          </div>
        </div>
      )}
    </div>
  );
}

export function ProjectStatus({ project }: { project: Project }) {
  return <span className="case-chip case-status micro" data-status={project.status}>{project.status}</span>;
}
