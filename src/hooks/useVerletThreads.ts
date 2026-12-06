import { useEffect, useRef, type RefObject } from 'react';
import { skills, type Category } from '@/data/skills';
import { edges } from '@/data/edges';
import { lightPaper, type Point } from '@/lib/lighting';
import { paperShapes } from '@/lib/paperShape';

type Particle = Point & { px: number; py: number };
type MotionPoint = Point & { vx: number; vy: number; rotation: number };
interface Settings {
  filter: Category | 'All'; focus?: string;
  reduced: boolean; staticMode: boolean; twang: () => void;
}
const clamp = (v: number, low: number, high: number) => Math.min(high, Math.max(low, v));
const count = 14;

function curve(points: Point[]) {
  let path = `M${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 1; i < count; i++) {
    const a = points[i-1], b = points[i], prev = points[Math.max(0,i-2)], next = points[Math.min(count-1,i+1)];
    path += `C${(a.x+(b.x-prev.x)/6).toFixed(1)} ${(a.y+(b.y-prev.y)/6).toFixed(1)} ${(b.x-(next.x-a.x)/6).toFixed(1)} ${(b.y-(next.y-a.y)/6).toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
  }
  return path;
}

function seedRope(a: Point, b: Point, slack: number) {
  return Array.from({ length: count }, (_, i) => {
    const t = i / (count-1), x = a.x + (b.x-a.x)*t;
    const y = a.y + (b.y-a.y)*t + Math.sin(t*Math.PI)*Math.hypot(b.x-a.x,b.y-a.y)*Math.sqrt(slack-1)*.55;
    return { x, y, px: x, py: y };
  });
}

function relax(points: Particle[], a: Point, b: Point, spacing: number, free: boolean, wind?: Point) {
  for (const [i,p] of points.entries()) {
    if (i === 0 || (!free && i === count-1)) continue;
    const dx = (p.x-p.px)*.95, dy = (p.y-p.py)*.95;
    p.px=p.x; p.py=p.y;
    p.x += dx; p.y += dy + .16;
    if (wind && Math.hypot(wind.x-p.x,wind.y-p.y)<30) p.x += .65;
  }
  for (let iter=0; iter<8; iter++) {
    for (let i=1; i<count; i++) {
      const left=points[i-1], right=points[i], dx=right.x-left.x, dy=right.y-left.y;
      const distance=Math.max(.001,Math.hypot(dx,dy)), ratio=(distance-spacing)/distance;
      const fixedLeft=i===1, fixedRight=!free && i===count-1;
      if (!fixedLeft) { const f=fixedRight?1:.5; left.x+=dx*ratio*f; left.y+=dy*ratio*f; }
      if (!fixedRight) { const f=fixedLeft?1:.5; right.x-=dx*ratio*f; right.y-=dy*ratio*f; }
    }
    Object.assign(points[0],a);
    if (!free) Object.assign(points[count-1],b);
  }
}

export function useVerletThreads(board: RefObject<HTMLDivElement>, settings: Settings) {
  const drag = useRef<(Point & { id: string }) | null>(null);
  const pinned = useRef(new Map<string,Point>());
  const positions = useRef(new Map<string,MotionPoint>());
  const wake = useRef(() => {});
  const config = useRef(settings);
  const { filter, focus, reduced, staticMode, twang } = settings;
  useEffect(() => {
    config.current = { filter, focus, reduced, staticMode, twang };
    wake.current();
  }, [filter,focus,reduced,staticMode,twang]);

  useEffect(() => {
    const field=board.current;
    if (!field || staticMode) return;
    const nodes=new Map(Array.from(field.querySelectorAll<HTMLElement>('[data-skill-node]'),node=>[node.dataset.skillNode!,node]));
    const pins=new Map(Array.from(nodes,([id,node])=>[id,node.querySelector<HTMLElement>('.case-pin')!]));
    const threads=Array.from(field.querySelectorAll<SVGGElement>('[data-thread]'),g=>({
      line:g.querySelector<SVGPathElement>('path')!, end:g.querySelector<SVGGElement>('.thread-end'),
      rope:[] as Particle[], length:0,
    }));
    let width=field.clientWidth, height=field.clientHeight, raf=0, visible=false, remaining=0;
    let lastPhysics=0, lastLight=0, twitchTimer=0, wind:Point|undefined;
    let lampX=.5, lampY=.42, lampVX=0, lampVY=0;
    function tick(time:number) {
      raf=0;
      const cfg=config.current;
      const simulate=time-lastPhysics>=15;
      if (simulate) lastPhysics=time;
      const illuminate=time-lastLight>=33 || cfg.reduced;
      if (illuminate) lastLight=time;
      for (const skill of skills) {
        const target = pinned.current.get(skill.id) ?? { x: skill.x * width, y: skill.y * height };
        const active=drag.current?.id===skill.id?drag.current:null;
        const m=positions.current.get(skill.id) ?? {...target,vx:0,vy:0,rotation:paperShapes[skill.id].rotation};
        const angle = paperShapes[skill.id].rotation;
        if (active || cfg.reduced) { Object.assign(m,active??target,{vx:0,vy:0,rotation:angle}); }
        else if(simulate) {
          m.vx=(m.vx+(target.x-m.x)*.082)*.79; m.vy=(m.vy+(target.y-m.y)*.082)*.79;
          m.x+=m.vx; m.y+=m.vy; m.rotation+=(angle-m.rotation)*.14;
        }
        m.x=clamp(m.x,55,width-55); m.y=clamp(m.y,27,height-68);
        positions.current.set(skill.id,m);
        const node=nodes.get(skill.id)!;
        node.style.transform=`translate3d(${m.x.toFixed(2)}px,${m.y.toFixed(2)}px,0) rotate(${m.rotation.toFixed(2)}deg)`;
      }
      const targets=skills.filter(s=>cfg.focus?s.id===cfg.focus:cfg.filter===s.category);
      const aim=targets.reduce((p,s)=>{const m=positions.current.get(s.id)!;return {x:p.x+m.x/width/targets.length,y:p.y+m.y/height/targets.length};},{x:0,y:0});
      const tx=targets.length?aim.x:.5, ty=targets.length?aim.y:.42;
      if(cfg.reduced){lampX=.5;lampY=.42;} else if(simulate){
        lampVX=(lampVX+(tx-lampX)*.046)*.79;lampVY=(lampVY+(ty-lampY)*.046)*.79;
        lampX+=lampVX;lampY+=lampVY;
      }
      if(illuminate){
        field!.style.setProperty('--pool-x',lampX*100+'%'); field!.style.setProperty('--pool-y',lampY*100+'%');
        for(const s of skills) lightPaper(nodes.get(s.id)!,positions.current.get(s.id)!,{x:width*.5,y:0},
          {x:width*lampX,y:height*lampY},width,height,cfg.focus===s.id,!cfg.reduced&&(cfg.focus===s.id||cfg.filter===s.category));
      }
      if(simulate || cfg.reduced){
        const bounds=field!.getBoundingClientRect();
        const anchors=new Map(Array.from(pins,([id,pin])=>{const r=pin.getBoundingClientRect();return [id,{x:r.left+r.width/2-bounds.left,y:r.top+r.height/2-bounds.top}];}));
        edges.forEach((edge,i)=>{
          const t=threads[i]; if(!t)return;
          const a=anchors.get(edge.from)!,b=anchors.get(edge.to)!;
          const distance=Math.hypot(a.x-b.x,a.y-b.y),free=i===16;
          const slack=i===5||i===13?1.3:1.04+(i*37%15)/100;
          if(!t.length)t.length=distance*slack;
          const length=Math.max(distance * 1.007, t.length);
          if(!t.rope.length||cfg.reduced)t.rope=seedRope(a,b,slack);
          if(!cfg.reduced)relax(t.rope,a,b,(free?length*.45:length)/(count-1),free,wind);
          t.line.setAttribute('d',curve(t.rope));
          const end=t.rope[count-1]; t.end?.setAttribute('transform',`translate(${end.x} ${end.y})`);
        });
        wind=undefined;
      }
      if(!cfg.reduced && (time<remaining || drag.current)) schedule();
    }
    function schedule(){if(!raf && visible && !document.hidden)raf=requestAnimationFrame(tick);}
    function activate(){remaining=performance.now()+1900;schedule();}
    function later(){
      clearTimeout(twitchTimer);
      if(!visible||document.hidden||config.current.reduced)return;
      twitchTimer=window.setTimeout(()=>{
        const t=threads[Math.floor(Math.random()*threads.length)];
        if(t?.rope[7]){t.rope[7].py+=3;config.current.twang();activate();}
        later();
      },8000+Math.random()*7000);
    }
    function sync(){
      cancelAnimationFrame(raf);raf=0;
      field!.dataset.awake=String(visible&&!document.hidden);
      later();activate();
    }
    function breeze(e:PointerEvent){
      if(config.current.reduced)return;
      const r=field!.getBoundingClientRect();wind={x:e.clientX-r.left,y:e.clientY-r.top};activate();
    }
    wake.current=()=>{activate();later();};
    const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync();});
    const resize=new ResizeObserver(()=>{width=field!.clientWidth;height=field!.clientHeight;
      threads.forEach(t=>{t.length=0;t.rope=[];});activate();});
    observer.observe(field);resize.observe(field);
    field.addEventListener('pointermove',breeze); document.addEventListener('visibilitychange',sync);
    return ()=>{observer.disconnect();resize.disconnect();clearTimeout(twitchTimer);cancelAnimationFrame(raf);
      field.removeEventListener('pointermove',breeze); document.removeEventListener('visibilitychange',sync);
      nodes.forEach(n=>n.style.removeProperty('transform'));wake.current=()=>{};};
  },[board,staticMode]);
  return {drag,pinned,positions,wake};
}
