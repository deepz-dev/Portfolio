import { useState, useRef, type KeyboardEvent } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { ProjectCover, ProjectStatus } from '@/components/ui/ProjectCover';
import type { Project } from '@/data/projects';
import { useSound } from '@/hooks/useSound';
import { rememberProjectList } from '@/lib/projectScroll';

export function CoverflowCarousel({ items }: { items: readonly Project[] }) {
  const [index, setIndex] = useState(0);
  const dragged = useRef(false);
  const { playTap } = useSound();
  const { key } = useLocation();
  const current = items[index];
  if (!current) return null;

  function select(next: number) {
    const wrapped = (next + items.length) % items.length;
    if (wrapped === index) return;
    setIndex(wrapped);
    playTap(next > index ? 'projectNext' : 'projectPrevious');
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    select(index + (event.key === 'ArrowRight' ? 1 : -1));
  }

  return (
    <div className="project-carousel" data-enter="body" role="region" aria-roledescription="carousel"
      aria-label="Portfolio projects" onKeyDown={onKeyDown}>
      <motion.div
        className="project-covers"
        onPointerDownCapture={() => { dragged.current = false; }}
        onPanStart={() => { dragged.current = true; }}
        onPanEnd={(_, { offset, velocity }) => {
          const horizontal = Math.abs(offset.x) > Math.abs(offset.y);
          if (horizontal && (Math.abs(offset.x) > 40 || Math.abs(velocity.x) > 450)) {
            select(index + (offset.x < 0 ? 1 : -1));
          }
        }}
      >
        {items.map((project, itemIndex) => {
          const position = itemIndex === index ? 'active'
            : itemIndex === (index + 1) % items.length ? 'right'
            : itemIndex === (index - 1 + items.length) % items.length ? 'left'
            : 'hidden';
          return (
            <div className="project-cover" data-position={position} key={project.slug}>
              <ProjectCover project={project} decorative />
              {position !== 'hidden' && (
                <Link className="project-cover-select" to={`/projects/${project.slug}`}
                  state={{ projectListKey: key }} aria-label={`View ${project.name} project`}
                  draggable={false} onClick={event => {
                    if (event.detail > 0 && dragged.current) {
                      event.preventDefault();
                      return;
                    }
                    if (!event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) rememberProjectList(key);
                    playTap('projectNext');
                  }} />
              )}
            </div>
          );
        })}
      </motion.div>
      <div className="project-carousel-footer">
        <div className="project-caption" aria-live="polite" aria-atomic="true">
          <div className="project-caption-title">
            <h3 className="work-display">{current.name}</h3>
            <ProjectStatus project={current} />
          </div>
          <p>{current.oneLiner}</p>
        </div>
        {items.length > 1 && (
          <div className="project-controls">
            <button type="button" className="bar-control" aria-label="Previous project" onClick={() => select(index - 1)}>
              <ChevronLeft size={19} aria-hidden="true" />
            </button>
            <button type="button" className="bar-control" aria-label="Next project" onClick={() => select(index + 1)}>
              <ChevronRight size={19} aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
