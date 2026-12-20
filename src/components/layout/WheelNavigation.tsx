import { useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { animate, cancelFrame, frame, useMotionValue, useReducedMotion } from 'framer-motion';
import { ArrowDown, ArrowUp } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { heroContent as hero } from '@/data/hero';
import { ThemeSwitch } from '@/components/ui/ThemeSwitch';
import { LiveClock } from '@/components/ui/LiveClock';
import { CursorReadout } from '@/components/ui/CursorReadout';
import { useSound } from '@/hooks/useSound';
import '@/styles/navigation.css';

const sections = [
  { id: 'top', label: 'Home' },
  { id: 'work', label: 'Experience' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'on-repeat', label: 'Music' },
  { id: 'contact', label: 'Contact' },
];

const count = sections.length;
const wrap = (value: number) => ((value % count) + count) % count;

function currentSection(pathname: string) {
  if (pathname.startsWith('/projects/')) return sections.findIndex(s => s.id === 'projects');
  if (pathname !== '/') return 0;
  if (window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2) return count - 1;
  return sections.reduce((index, section, i) => {
    const rect = document.getElementById(section.id)?.getBoundingClientRect();
    return rect && rect.top <= innerHeight * .4 ? i : index;
  }, 0);
}

interface Drag {
  id: number;
  start: number;
  position: number;
  radius: number;
  center: number;
  step: number;
}

// Track the angle under the pointer, so a label dragged to the middle lands there.
function angle(y: number, drag: Drag) {
  return Math.atan2(y - drag.center, drag.radius) / drag.step;
}

function WheelDialog({ dismiss, replay }: { dismiss: () => void; replay: () => void }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { playTap, soundEnabled, toggleSound } = useSound();
  const dialog = useRef<HTMLDialogElement>(null);
  const scale = useRef<HTMLElement>(null);
  const settle = useRef<number>();
  const committing = useRef(false);
  const drag = useRef<Drag | null>(null);
  const moved = useRef(false);
  const reduced = useReducedMotion();
  const [selected, setSelected] = useState(() => currentSection(pathname));
  const rotation = useMotionValue(selected);
  const target = useRef(selected);
  const active = useRef<HTMLAnchorElement>(null);

  useLayoutEffect(() => {
    const panel = dialog.current!;
    const spokes = Array.from(scale.current!.querySelectorAll('a'));
    let highlighted = -1;
    // Coalesce pointer samples into one paint. React only needs the selected index.
    function paint() {
      const position = rotation.get();
      spokes.forEach((spoke, index) => {
        const offset = wrap(index - position + count / 2) - count / 2;
        const distance = Math.abs(offset);
        spoke.style.transform = `rotate(calc(${offset} * var(--step)))`;
        spoke.style.opacity = String(Math.min(1 - distance * .25, Math.max(0, (2.8 - distance) * .65)));
        spoke.style.visibility = distance >= 2.8 ? 'hidden' : '';
      });
      const index = wrap(Math.round(position));
      if (index !== highlighted) {
        highlighted = index;
        setSelected(index);
      }
    }
    paint();
    const unsubscribe = rotation.on('change', () => frame.render(paint));
    panel.showModal();
    document.dispatchEvent(new Event('portfolio:menu'));
    return () => {
      window.clearTimeout(settle.current);
      unsubscribe();
      cancelFrame(paint);
      rotation.stop();
      panel.close();
      document.dispatchEvent(new Event('portfolio:menu'));
    };
  }, [rotation]);

  useLayoutEffect(() => {
    active.current?.focus({ preventScroll: true });
  }, [selected]);

  // One unit is one spoke. Keep fractional positions until input ends.
  function glide(to: number, duration = .32) {
    if (committing.current) return;
    target.current = to;
    if (reduced) rotation.jump(to);
    else animate(rotation, to, { duration, ease: [0.18, 0.78, 0.25, 1] });
  }

  function turn(steps: number) {
    commit(Math.round(rotation.get()) + steps);
  }

  function keyDown(event: KeyboardEvent) {
    if (event.altKey || event.metaKey || event.ctrlKey || committing.current) return;
    switch (event.key) {
      case 'ArrowUp': case 'ArrowLeft': turn(-1); break;
      case 'ArrowDown': case 'ArrowRight': turn(1); break;
      case 'Home': glide(Math.round(rotation.get()) - selected); break;
      case 'End': glide(Math.round(rotation.get()) + count - 1 - selected); break;
      default: return;
    }
    window.clearTimeout(settle.current);
    event.preventDefault();
  }

  function begin(event: PointerEvent<HTMLDialogElement>) {
    if (!event.isPrimary || event.button !== 0 || committing.current) return;
    moved.current = false;
    if ((event.target as Element).closest('button')) return;
    window.clearTimeout(settle.current);
    rotation.stop();
    target.current = rotation.get();
    const arc = scale.current!;
    const style = getComputedStyle(arc);
    const radius = parseFloat(style.transformOrigin);
    const center = arc.offsetHeight / 2;
    const across = Math.max(0, event.clientX - arc.offsetLeft);
    drag.current = {
      id: event.pointerId, start: event.clientY, position: target.current, center,
      radius: Math.max(center * .65, radius - across),
      step: Math.abs(parseFloat(style.getPropertyValue('--step'))) * Math.PI / 180,
    };
  }

  function move(event: PointerEvent<HTMLDialogElement>) {
    const start = drag.current;
    if (!start || event.pointerId !== start.id) return;
    const distance = start.start - event.clientY;
    if (!moved.current && Math.abs(distance) < 5) return;
    if (!moved.current) {
      moved.current = true;
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    target.current = start.position + angle(start.start, start) - angle(event.clientY, start);
    rotation.jump(target.current);
  }

  function release(event: PointerEvent<HTMLDialogElement>) {
    const start = drag.current;
    if (!start || start.id !== event.pointerId) return;
    drag.current = null;
    if (!moved.current) return;
    commit(Math.round(rotation.get()));
  }

  function commit(center: number) {
    if (committing.current) return;
    window.clearTimeout(settle.current);
    committing.current = true;
    const openSection = () => {
      const { id } = sections[wrap(center)];
      playTap(id === 'contact' ? 'contactNav' : 'workNav');
      dismiss();
      navigate('/#' + id);
    };
    if (reduced) {
      openSection();
    } else {
      animate(rotation, center, { duration: .16, ease: 'easeOut', onComplete: openSection });
    }
  }

  return (
    <dialog ref={dialog} data-lenis-prevent="" className="wheel-dialog" aria-label="Portfolio navigation"
      onCancel={dismiss} onKeyDown={keyDown}
      onWheel={event => {
        if (event.ctrlKey || drag.current || committing.current) return;
        const unit = event.deltaMode === 1 ? 18 : event.deltaMode === 2 ? innerHeight : 1;
        glide(target.current + event.deltaY * unit / 150, .24);
        window.clearTimeout(settle.current);
        settle.current = window.setTimeout(() => glide(Math.round(target.current), .18), 200);
      }}
      onPointerDown={begin}
      onPointerMove={move} onPointerUp={release}
      onPointerCancel={() => { drag.current = null; glide(Math.round(rotation.get())); }}
      onClickCapture={event => {
        if (committing.current || (event.detail && moved.current)) {
          event.preventDefault();
          event.stopPropagation();
        } else if (event.target === event.currentTarget) dismiss();
      }}>
      <div className="wheel-brand micro">{hero.wordmark}</div>
      <nav ref={scale} aria-label="Sections" className="wheel-scale">
        {sections.map(({ id, label }, index) => {
          const current = index === selected;
          return (
            <Link key={id} ref={current ? active : undefined} to={'/#' + id} draggable={false}
              tabIndex={current ? 0 : -1}
              aria-describedby={current ? 'wheel-help' : undefined}
              className="wheel-spoke" data-selected={current}
              onClick={event => {
                if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
                playTap(id === 'contact' ? 'contactNav' : 'workNav');
                dismiss();
              }}>
              <span className="wheel-number">{String(index + 1).padStart(2, '0')}</span>
              <span className="wheel-label">{label}</span>
              {[1, 2, 3].map(n => <i key={n} style={{ transform: `rotate(calc(${n} * var(--step) / 4))` }} />)}
            </Link>
          );
        })}
      </nav>
      <div className="wheel-guide">
        <button aria-label="Previous section" onClick={() => turn(-1)}><ArrowUp size={18} /></button>
        <div className="wheel-controls">
          <button className="dock-sound" aria-label="Sound effects" aria-pressed={soundEnabled}
            onClick={toggleSound}>Sound <small>{soundEnabled ? 'On' : 'Off'}</small></button>
          <button className="wheel-close" onClick={dismiss} aria-label="Close menu">Close</button>
          <ThemeSwitch textOnly className="dock-theme" />
        </div>
        <button aria-label="Next section" onClick={() => turn(1)}><ArrowDown size={18} /></button>
      </div>
      <span id="wheel-help" className="micro">Drag &amp; release to open</span>
      <div className="wheel-meta micro">
        {pathname === '/' && <button onClick={() => {
          playTap('replay');
          dismiss();
          navigate({ hash: '' }, { replace: true });
          replay();
        }}>Replay intro</button>}
        <span><LiveClock timezone={hero.timezone} /> {hero.timezoneLabel}</span>
        <CursorReadout />
      </div>
    </dialog>
  );
}

export function WheelNavigation({ onReplay }: { onReplay: () => void }) {
  const { playTap } = useSound();
  const [open, setOpen] = useState(false);

  return <>
    <div className="nav-dock">
      <button className="menu-trigger" aria-haspopup="dialog" aria-expanded={open}
        onClick={() => { playTap('workNav'); setOpen(true); }}>Menu</button>
    </div>
    {open && <WheelDialog dismiss={() => setOpen(false)} replay={() => {
      window.scrollTo({ top: 0, behavior: 'instant' });
      onReplay();
    }} />}
  </>;
}
