import { useEffect, useRef } from 'react';

export function CursorReadout() {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const fine = matchMedia('(min-width: 768px) and (pointer: fine)');
    const format = (value: number, limit: number) =>
      String(Math.min(9999, limit, Math.max(0, Math.round(value)))).padStart(4, '0');
    const move = (event: PointerEvent) => {
      if (fine.matches && ref.current) ref.current.textContent =
        'X ' + format(event.clientX, innerWidth) + ' Y ' + format(event.clientY, innerHeight);
    };
    window.addEventListener('pointermove', move, { passive: true });
    return () => window.removeEventListener('pointermove', move);
  }, []);
  return <span className="cursor-readout" ref={ref} aria-hidden="true">X 0000 Y 0000</span>;
}
