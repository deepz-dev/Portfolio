import { edges } from '@/data/edges';

export function ThreadLayer({visible,chain}:{visible:ReadonlySet<string>;chain:ReadonlySet<string>}) {
  return <svg className="case-strings" aria-hidden="true">
    <defs><filter id="ink-bleed"><feTurbulence type="fractalNoise" baseFrequency=".17" numOctaves="2" result="noise"/>
      <feDisplacementMap in="SourceGraphic" in2="noise" scale="1.2"/></filter></defs>
    {edges.map((edge,i)=><g key={edge.from+edge.to} data-thread data-type={edge.type}
      data-visible={Number(visible.has(edge.from))+Number(visible.has(edge.to))} data-highlight={chain.has(edge.from)&&chain.has(edge.to)}>
      <use href={'#cotton-'+i} x="1" y="2" className="thread-shadow"/>
      <path id={'cotton-'+i} className="thread-base"/>
      <use href={'#cotton-'+i} className="thread-twist"/><use href={'#cotton-'+i} className="thread-fuzz"/>
    </g>)}
  </svg>;
}
