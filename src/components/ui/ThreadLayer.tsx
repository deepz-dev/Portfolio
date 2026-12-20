import { useLayoutEffect, useRef } from 'react';
import { edges } from '@/data/edges';

interface ThreadLayerProps {
  visible: ReadonlySet<string>;
  chain: ReadonlySet<string>;
  compact?: boolean;
}

export function ThreadLayer({ visible, chain, compact = false }: ThreadLayerProps) {
  const layer = useRef<SVGSVGElement>(null);

  // Phone layouts only need to redraw the strings when the notes reflow.
  useLayoutEffect(() => {
    const svg = layer.current;
    const grid = svg?.parentElement;
    if (!compact || !svg || !grid) return;
    const notes = grid.querySelectorAll<HTMLElement>('[data-skill-node]');
    const draw = () => {
      const pins = new Map<string, { x: number; y: number }>();
      notes.forEach(note => {
        if (note.dataset.skillNode) pins.set(note.dataset.skillNode, {
          x: note.offsetLeft + note.offsetWidth / 2, y: note.offsetTop + 8,
        });
      });
      edges.forEach(({ from, to }, index) => {
        const a = pins.get(from);
        const b = pins.get(to);
        if (!a || !b) return;
        const x = (a.x + b.x) / 2 + (a.y - b.y) * .12;
        const y = (a.y + b.y) / 2 + Math.abs(a.x - b.x) * .24;
        svg.querySelector(`#cotton-${index}`)?.setAttribute('d', `M${a.x} ${a.y} Q${x} ${y} ${b.x} ${b.y}`);
      });
    };
    draw();
    const observer = new ResizeObserver(draw);
    observer.observe(grid);
    notes.forEach(note => observer.observe(note));
    return () => observer.disconnect();
  }, [compact, visible]);

  return <svg className="case-strings" aria-hidden="true" ref={layer}>
    <defs><filter id="ink-bleed"><feTurbulence type="fractalNoise" baseFrequency=".17" numOctaves="2" result="noise"/>
      <feDisplacementMap in="SourceGraphic" in2="noise" scale="1.2"/></filter></defs>
    {edges.map((edge,i)=> compact && (!visible.has(edge.from) || !visible.has(edge.to)) ? null :
      <g key={edge.from+edge.to} data-thread data-type={edge.type}
      data-visible={Number(visible.has(edge.from))+Number(visible.has(edge.to))} data-highlight={chain.has(edge.from)&&chain.has(edge.to)}>
      <use href={'#cotton-'+i} x="1" y="2" className="thread-shadow"/>
      <path id={'cotton-'+i} className="thread-base"/>
      <use href={'#cotton-'+i} className="thread-twist"/><use href={'#cotton-'+i} className="thread-fuzz"/>
    </g>)}
  </svg>;
}
