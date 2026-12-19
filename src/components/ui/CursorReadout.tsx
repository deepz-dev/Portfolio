import { useEffect, useRef } from 'react';

export function CursorReadout() {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const fine = matchMedia('(min-width: 768px) and (pointer: fine)');
    const format = (value: number, limit: number) =>
      String(Math.min(9999, limit, Math.max(0, Math.round(value)))).padStart(4, '0');
    let frame = 0;
    let x = 0;
    let y = 0;
    const move = (event: PointerEvent) => {
      if (!fine.matches || event.pointerType !== 'mouse') return;
      x = event.clientX;
      y = event.clientY;
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        if (ref.current) ref.current.textContent = 'X ' + format(x, innerWidth) + ' Y ' + format(y, innerHeight);
      });
    };
    window.addEventListener('pointermove', move, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', move);
    };
  }, []);
  return <span className="cursor-readout" ref={ref} aria-hidden="true">X 0000 Y 0000</span>;
}
