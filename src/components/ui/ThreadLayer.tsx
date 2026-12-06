import { edges } from '@/data/edges';

export function ThreadLayer({visible,chain}:{visible:ReadonlySet<string>;chain:ReadonlySet<string>}) {
  return <svg className="case-strings" aria-hidden="true">
    <defs><filter id="ink-bleed"><feTurbulence type="fractalNoise" baseFrequency=".17" numOctaves="2" result="noise"/>
      <feDisplacementMap in="SourceGraphic" in2="noise" scale="1.2"/></filter></defs>
    {edges.map((edge,i)=><g key={edge.from+edge.to} data-thread data-type={edge.type}
      data-visible={Number(visible.has(edge.from))+Number(visible.has(edge.to))} data-highlight={chain.has(edge.from)&&chain.has(edge.to)}>
      <path id={'cotton-'+i} className="thread-base"/>
      <use href={'#cotton-'+i} className="thread-twist"/><use href={'#cotton-'+i} className="thread-fuzz"/>
      {i===16 && <g className="thread-end"><path d="M0 0l-2 5m2-5 1 7m-1-7 3 4"/></g>}
    </g>)}
  </svg>;
}
