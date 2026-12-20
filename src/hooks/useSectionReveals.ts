import { useLayoutEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

export function useSectionReveals() {
  const page = useRef<HTMLDivElement>(null);
  const { pathname } = useLocation();

  useLayoutEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // Observe the content, never the scroll target. Each part enters once,
    // even when a tall section spans several phone screens.
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        observer.unobserve(entry.target);
        entry.target.classList.add('entered');
      }
    }, { rootMargin: '24px 0px' });
    page.current?.querySelectorAll('[data-enter]').forEach(element => observer.observe(element));
    return () => observer.disconnect();
  }, [pathname]);

  return page;
}
