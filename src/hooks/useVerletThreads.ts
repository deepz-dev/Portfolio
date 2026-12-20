import { useEffect, useRef, type RefObject } from 'react';
import { categories, clusters, skills, type Category } from '@/data/skills';
import { edges, type Edge } from '@/data/edges';
import { lightPaper, type Point } from '@/lib/lighting';
import { paperShapes } from '@/lib/paperShape';
import { watchScene } from '@/lib/sceneActivity';

type Particle = Point & { px: number; py: number };
type MotionPoint = Point & { vx: number; vy: number; rotation: number };
interface Settings {
  filter: Category | 'All'; focus?: string;
  reduced: boolean; staticMode: boolean; organized: boolean; twang: () => void;
}
const clamp = (v: number, low: number, high: number) => Math.min(high, Math.max(low, v));
const count = 14;

// Match the original gradient's 68% farthest-corner stop by scaling a cached ellipse.
const poolScale = (position: number) => (2 * Math.SQRT2 * .68 * Math.max(position, 1-position)).toFixed(3);

const grid = new Map<string, Point>();
const centroid = { x: 0, y: 0 };
let weight = 0;
for (const skill of skills) {
  const importance = skill.tier === 'core' ? 2 : 1;
  centroid.x += skill.x * importance;
  centroid.y += skill.y * importance;
  weight += importance;
}
centroid.x /= weight;
centroid.y /= weight;
for (const category of categories) {
  const { x, y, columns, step } = clusters[category];
  const members = skills.filter(skill => skill.category === category);
  members.forEach((skill, index) => {
    const row = Math.floor(index / columns);
    const rowSize = Math.min(columns, members.length - row * columns);
    grid.set(skill.id, {
      x: x + (index % columns - (rowSize - 1) / 2) * step,
      y: y + .083 + row * (columns === 5 ? .17 : .135),
    });
  });
}

interface Obstacle { id: string; left: number; right: number; top: number; bottom: number }

// Bend only the drawn strand. The simulation keeps its slack and both fixed pins.
function route(points: Point[], edge: Edge, obstacles: Obstacle[]) {
  const start = points[0], end = points[count - 1];
  const horizontal = Math.abs(end.x - start.x) > Math.abs(end.y - start.y);
  const routed = points.slice();
  for (const box of obstacles) {
    if (box.id === edge.from || box.id === edge.to) continue;
    const centerX = (box.left + box.right) / 2;
    const centerY = (box.top + box.bottom) / 2;
    const nearest = Math.round(clamp(horizontal
      ? (centerX - start.x) / (end.x - start.x)
      : (centerY - start.y) / (end.y - start.y || 1), 0, 1) * (count - 1));
    const targetX = points[nearest].x < centerX ? box.left : box.right;
    const targetY = points[nearest].y < centerY ? box.top : box.bottom;
    for (let i = 1; i < count - 1; i++) {
      const { x, y } = routed[i];
      if (x > box.left && x < box.right && y > box.top && y < box.bottom) {
        routed[i] = horizontal ? { x, y: targetY } : { x: targetX, y };
      }
    }
  }
  return routed;
}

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

function relax(points: Particle[], a: Point, b: Point, spacing: number, wind?: Point) {
  for (const [i,p] of points.entries()) {
    if (i === 0 || i === count-1) continue;
    const dx = (p.x-p.px)*.95, dy = (p.y-p.py)*.95;
    p.px=p.x; p.py=p.y;
    p.x += dx; p.y += dy + .16;
    if (wind && Math.hypot(wind.x-p.x,wind.y-p.y)<30) p.x += .65;
  }
  for (let iter=0; iter<8; iter++) {
    for (let i=1; i<count; i++) {
      const left=points[i-1], right=points[i], dx=right.x-left.x, dy=right.y-left.y;
      const distance=Math.max(.001,Math.hypot(dx,dy)), ratio=(distance-spacing)/distance;
      const fixedLeft=i===1, fixedRight=i===count-1;
      if (!fixedLeft) { const f=fixedRight?1:.5; left.x+=dx*ratio*f; left.y+=dy*ratio*f; }
      if (!fixedRight) { const f=fixedLeft?1:.5; right.x-=dx*ratio*f; right.y-=dy*ratio*f; }
    }
    Object.assign(points[0],a);
    Object.assign(points[count-1],b);
  }
}

export function useVerletThreads(board: RefObject<HTMLDivElement>, settings: Settings) {
  const drag = useRef<(Point & { id: string }) | null>(null);
  const pinned = useRef(new Map<string,Point>());
  const positions = useRef(new Map<string,MotionPoint>());
  const wake = useRef(() => {});
  const config = useRef(settings);
  const { filter, focus, reduced, staticMode, organized, twang } = settings;
  useEffect(() => {
    config.current = { filter, focus, reduced, staticMode, organized, twang };
    wake.current();
  }, [filter,focus,reduced,staticMode,organized,twang]);

  useEffect(() => {
    const field=board.current;
    if (!field || staticMode) return;
    const nodes=new Map(Array.from(field.querySelectorAll<HTMLElement>('[data-skill-node]'),node=>[node.dataset.skillNode!,node]));
    const pins=new Map(Array.from(nodes,([id,node])=>[id,node.querySelector<HTMLElement>('.case-pin')!]));
    const pool = field.querySelector<HTMLElement>('.wall-pool')!;
    const paper = new Map(Array.from(nodes, ([id, node]) => [id, node.querySelector<HTMLElement>('.paper-stock')!]));
    const faces = Array.from(nodes, ([id, node]) => ({ id, face: node.querySelector<HTMLElement>('.skill-face')! }));
    const threads=Array.from(field.querySelectorAll<SVGGElement>('[data-thread]'),g=>({
      line:g.querySelector<SVGPathElement>('path')!,
      rope:[] as Particle[], length:0, drawn:[] as Point[],
    }));
    let width=field.clientWidth, height=field.clientHeight, raf=0, visible=false, remaining=0;
    let lastPhysics=0, lastLight=0, twitchTimer=0, wind:Point|undefined;
    let lampX=centroid.x, lampY=centroid.y, lampVX=0, lampVY=0;
    function tick(time:number) {
      raf=0;
      const cfg=config.current;
      const simulate=time-lastPhysics>=15;
      const steps=clamp(Math.round((time-lastPhysics)/16.67),1,4);
      if (simulate) lastPhysics=time;
      const illuminate=time-lastLight>=33 || cfg.reduced;
      if (illuminate) lastLight=time;
      for (const skill of skills) {
        const home = cfg.organized ? grid.get(skill.id)! : skill;
        const target = pinned.current.get(skill.id) ?? { x: home.x * width, y: home.y * height };
        const active=drag.current?.id===skill.id?drag.current:null;
        const m=positions.current.get(skill.id) ?? {...target,vx:0,vy:0,rotation:paperShapes[skill.id].rotation};
        const angle = cfg.organized ? 0 : paperShapes[skill.id].rotation;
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
      const tx=targets.length?aim.x:centroid.x, ty=targets.length?aim.y:centroid.y;
      if(cfg.reduced){lampX=tx;lampY=ty;} else if(simulate){
        lampVX=(lampVX+(tx-lampX)*.046)*.79;lampVY=(lampVY+(ty-lampY)*.046)*.79;
        lampX+=lampVX;lampY+=lampVY;
      }
      if(simulate || cfg.reduced){
        const bounds=field!.getBoundingClientRect();
        const obstacles = faces.map(({ id, face }) => {
          const rect = face.getBoundingClientRect();
          return { id, left: rect.left - bounds.left - 7, right: rect.right - bounds.left + 7,
            top: rect.top - bounds.top - 7, bottom: rect.bottom - bounds.top + 7 };
        });
        const anchors=new Map(Array.from(pins,([id,pin])=>{const r=pin.getBoundingClientRect();return [id,{x:r.left+r.width/2-bounds.left,y:r.top+r.height/2-bounds.top}];}));
        edges.forEach((edge,i)=>{
          const t=threads[i]; if(!t)return;
          const a=anchors.get(edge.from)!,b=anchors.get(edge.to)!;
          const distance=Math.hypot(a.x-b.x,a.y-b.y);
          const slack=i===5||i===13?1.3:1.04+(i*37%15)/100;
          if(!t.length)t.length=distance*slack;
          const length=Math.max(distance * 1.007, t.length);
          if(!t.rope.length||cfg.reduced)t.rope=seedRope(a,b,slack);
          if(!cfg.reduced) {
            for (let step=0;step<steps;step++) relax(t.rope,a,b,length/(count-1),step===0 ? wind : undefined);
          }
          // Compare with the last painted geometry so tiny changes can accumulate
          // without rebuilding three textured SVG strokes for subpixel jitter.
          const points = route(t.rope, edge, obstacles);
          if (t.drawn.length && points.every((p,j) =>
            Math.abs(p.x-t.drawn[j].x)<.35 && Math.abs(p.y-t.drawn[j].y)<.35)) return;
          t.line.setAttribute('d', curve(points));
          t.drawn = points.map(({x,y})=>({x,y}));
        });
        wind=undefined;
      }
      // Keep changing light values local to the painted surfaces, after all layout reads.
      if(illuminate){
        pool.style.transform=`translate(${(lampX*100-50).toFixed(2)}%,${(lampY*100-50).toFixed(2)}%) scale(${poolScale(lampX)},${poolScale(lampY)})`;
        for(const s of skills) lightPaper(nodes.get(s.id)!,paper.get(s.id)!,positions.current.get(s.id)!,{x:width*centroid.x,y:0},
          {x:width*lampX,y:height*lampY},width,height,cfg.focus===s.id,!cfg.reduced&&(cfg.focus===s.id||cfg.filter===s.category));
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
      later();
      if (visible && !threads[0]?.drawn.length) activate();
      else schedule();
    }
    function breeze(e:PointerEvent){
      if(!visible || config.current.reduced)return;
      const r=field!.getBoundingClientRect();wind={x:e.clientX-r.left,y:e.clientY-r.top};activate();
    }
    wake.current=()=>{activate();later();};
    // Paint the pins and strings once on entry, even during a long scroll.
    const unwatch=watchScene(field, active=>{visible=active;sync();}, () => {
      tick(performance.now());
      remaining = performance.now() + 1900;
    });
    const resize=new ResizeObserver(()=>{
      const nextWidth=field.clientWidth, nextHeight=field.clientHeight;
      if (nextWidth===width && nextHeight===height) return;
      // Pinned cards keep their relative location. Re-seat the others immediately
      // so they don't spring from the old viewport into neighboring clusters.
      for (const pin of pinned.current.values()) {
        pin.x *= nextWidth / width;
        pin.y *= nextHeight / height;
      }
      width=nextWidth;
      height=nextHeight;
      positions.current.clear();
      threads.forEach(t=>{t.length=0;t.rope=[];});
      activate();
    });
    resize.observe(field);
    field.addEventListener('pointermove',breeze);
    return ()=>{unwatch();resize.disconnect();clearTimeout(twitchTimer);cancelAnimationFrame(raf);
      field.removeEventListener('pointermove',breeze);
      nodes.forEach(n=>n.style.removeProperty('transform'));wake.current=()=>{};};
  },[board,staticMode]);
  return {drag,pinned,positions,wake};
}
