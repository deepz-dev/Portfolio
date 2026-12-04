import { useState, useRef, type KeyboardEvent } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useSound } from '@/hooks/useSound';
import type { Project } from '@/types';

export function CoverflowCarousel({ items }: { items: readonly Project[] }) {
  const [index, setIndex] = useState(0);
  const dragged = useRef(false);
  const { playTap } = useSound();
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
    <div className="project-carousel" role="region" aria-roledescription="carousel"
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
          const offset = itemIndex - index;
          const position = offset === 0 ? 'active' : offset === -1 ? 'left' : offset === 1 ? 'right' : 'hidden';
          return (
            <div className="project-cover" data-position={position} key={project.id}>
              {project.imageUrl && (
                <img src={project.imageUrl} alt={offset === 0 ? `${project.title} project preview` : ''}
                  loading="lazy" decoding="async" draggable={false} />
              )}
              {Math.abs(offset) === 1 && (
                <button type="button" className="project-cover-select" tabIndex={-1}
                  aria-label={`Show ${project.title}`} onClick={() => {
                    if (!dragged.current) select(itemIndex);
                  }} />
              )}
            </div>
          );
        })}
      </motion.div>
      <div className="project-carousel-footer">
        <div className="project-caption" aria-live="polite" aria-atomic="true">
          <h3 className="work-display">{current.title}</h3>
          <p>{current.description}</p>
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
