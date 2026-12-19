import { useEffect, useRef } from 'react';

const glyphs = '·+/. :01    ';
const grid = Array.from({ length: 24 }, (_, row) =>
  Array.from({ length: 24 }, (_, col) =>
    glyphs[(row * 13 + col * 7 + row * col * 3) % glyphs.length]).join('')
).join('\n');

export function CursorGlyphs() {
  const field = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = field.current!;
    const enabled = matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)');
    let idle: number;
    let frame = 0;
    let x = 0;
    let y = 0;
    const hide = () => { delete element.dataset.active; };
    const move = (event: PointerEvent) => {
      if (!enabled.matches || event.pointerType !== 'mouse') return;
      if (event.target instanceof Element && event.target.closest('dialog')) return;
      x = event.clientX;
      y = event.clientY;
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        // Move a small window over a stationary grid instead of painting a full-screen canvas.
        element.style.transform = `translate(${x - 120}px, ${y - 120}px)`;
        const grid = element.firstElementChild as HTMLElement;
        grid.style.transform = `translate(${-x % 240}px, ${-y % 240}px)`;
        if (!element.hasAttribute('data-active')) element.dataset.active = '';
        window.clearTimeout(idle);
        idle = window.setTimeout(hide, 180);
      });
    };
    window.addEventListener('pointermove', move, { passive: true });
    document.documentElement.addEventListener('pointerleave', hide);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(idle);
      window.removeEventListener('pointermove', move);
      document.documentElement.removeEventListener('pointerleave', hide);
    };
  }, []);

  return <div aria-hidden="true" className="cursor-glyphs" ref={field}>
    <pre>{grid}</pre>
  </div>;
}
