import { useLayoutEffect, type RefObject } from 'react';

const timeline = {
  ease: 'cubic-bezier(.22, 1, .36, 1)',
  duration: 780,
  offset: '20px',
  blur: '6px',
  portrait: { delay: 150, scale: .98 },
  role: 550,
  headline: { delay: 750, stagger: 120 },
  tagline: 1100,
  stack: { delay: 1250, stagger: 50 },
  buttons: { delay: 1400, stagger: 80 },
  socials: { delay: 1600, stagger: 60 },
  nav: { delay: 350, duration: 600 },
};

export const nameMotion = { stagger: 132, glyph: 96, letter: 260, ease: timeline.ease };
let played = false;

export function useHeroEntrance(ref: RefObject<HTMLElement>, replayKey: number) {
  useLayoutEffect(() => {
    const hero = ref.current;
    if (!hero || (!replayKey && (played || location.hash))) return;
    const intro = document.getElementById('intro');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!intro || reduced.matches || (!replayKey && !intro.classList.contains('running'))) {
      intro?.classList.remove('running');
      return;
    }
    const nav = document.querySelector<HTMLElement>('.nav-dock');
    const targets = nav ? [hero, nav] : [hero];
    const animations: Animation[] = [];
    delete hero.dataset.reveal;
    targets.forEach(element => { element.style.visibility = 'hidden'; });

    if (replayKey) {
      intro.classList.remove('running', 'leaving');
      intro.getBoundingClientRect();
      intro.classList.add('running');
    }
    const root = document.getElementById('root')!;
    const skip = intro.querySelector('button')!;
    root.inert = true;
    if (replayKey) skip.focus({ preventScroll: true });
    const sweep = intro.querySelector('.needle')?.getAnimations()[0];
    const events = new AbortController();
    const options = { signal: events.signal };
    const deadline = window.setTimeout(() => finish(false), 1750);
    skip.addEventListener('click', () => finish(true), options);
    window.addEventListener('keydown', event => {
      if (event.key === 'Escape') finish(true);
    }, options);
    reduced.addEventListener('change', () => finish(true), options);
    Promise.allSettled([sweep?.finished, document.fonts.ready]).then(() => finish(false));

    const finish = (skipped: boolean) => {
      if (events.signal.aborted) return;
      events.abort();
      window.clearTimeout(deadline);
      root.inert = false;
      played = true;
      if (skipped) intro.classList.remove('running');
      else intro.classList.add('leaving');
      targets.forEach(element => { element.style.visibility = ''; });
      if (skipped || reduced.matches) {
        hero.focus({ preventScroll: true });
        return;
      }
      hero.dataset.reveal = '';
      const rise = (element: Element, delay: number, text = false, offset = timeline.offset,
        scale = 1, duration = timeline.duration) => {
        animations.push(element.animate({
          opacity: [0, 1],
          transform: [`translateY(${offset}) scale(${scale})`, 'none'],
          ...(text ? { filter: [`blur(${timeline.blur})`, 'none'] } : {}),
        }, { delay, duration, easing: timeline.ease, fill: 'backwards' }));
      };
      rise(hero.querySelector('.hero-portrait figure')!, timeline.portrait.delay, false, timeline.offset, timeline.portrait.scale);
      rise(hero.querySelector('.hero-role')!, timeline.role, true);
      // Group words by their rendered line so the mask follows natural wrapping.
      const lines = new Set<number>();
      hero.querySelectorAll<HTMLElement>('.hero-word').forEach(word => {
        lines.add(word.offsetTop);
        rise(word.firstElementChild!, timeline.headline.delay + (lines.size - 1) * timeline.headline.stagger, true, '100%');
      });
      rise(hero.querySelector('.hero-tagline')!, timeline.tagline, true);
      const sequence = (selector: string, timing: { delay: number; stagger: number }, text = false) =>
        hero.querySelectorAll(selector).forEach((element, i) => rise(element, timing.delay + i * timing.stagger, text));
      sequence('.hero-stack > span', timeline.stack, true);
      sequence('.hero-links a', timeline.buttons);
      sequence('.hero-socials a', timeline.socials);
      if (nav) rise(nav, timeline.nav.delay, false, timeline.offset, 1, timeline.nav.duration);
    };
    return () => {
      root.inert = false;
      events.abort();
      window.clearTimeout(deadline);
      queueMicrotask(() => {
        if (!hero.isConnected) intro?.classList.remove('running');
      });
      animations.forEach(animation => animation.cancel());
      targets.forEach(element => { element.style.visibility = ''; });
    };
  }, [ref, replayKey]);
}
