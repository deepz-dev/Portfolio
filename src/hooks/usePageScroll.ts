import { useLayoutEffect, useRef } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { projectListKey, projectListPosition } from '@/lib/projectScroll';

export function usePageScroll() {
  const { pathname, hash, key, state } = useLocation();
  const navigation = useNavigationType();
  const engine = useRef<Lenis>();

  useLayoutEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    function configure() {
      engine.current?.destroy();
      // Keep native touch momentum and vertical panning over horizontal controls.
      engine.current = reduced.matches ? undefined : new Lenis({
        autoRaf: true,
        lerp: .14,
        smoothKeyboard: true,
        syncTouch: false,
      });
    }
    function interrupt() {
      engine.current?.reset();
    }
    configure();
    reduced.addEventListener('change', configure);
    document.addEventListener('portfolio:menu', interrupt);
    return () => {
      reduced.removeEventListener('change', configure);
      document.removeEventListener('portfolio:menu', interrupt);
      engine.current?.destroy();
    };
  }, []);

  useLayoutEffect(() => {
    const scroll = engine.current;
    scroll?.reset();
    if (pathname !== '/') return;
    const restored = projectListPosition(projectListKey(state) ?? (navigation === 'POP' ? key : undefined));
    const section = document.getElementById(restored !== undefined ? 'projects' : hash.slice(1));
    if (!section) return;
    section.focus({ preventScroll: true });
    const top = restored ?? section.getBoundingClientRect().top + window.scrollY
      - parseFloat(getComputedStyle(section).scrollMarginTop);
    if (!scroll) {
      window.scrollTo({ top, behavior: 'instant' });
      return;
    }
    // A route change or a just-expanded card can precede Lenis's resize observer.
    scroll.resize();
    const distance = Math.abs(top - window.scrollY);
    scroll.scrollTo(top, {
      immediate: restored !== undefined || navigation === 'POP',
      duration: Math.min(.95, .38 + distance / 4500),
      easing: t => 1 - (1 - t) ** 3,
    });
  }, [hash, key, navigation, pathname, state]);
}
