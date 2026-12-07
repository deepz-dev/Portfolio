import { useEffect, useId, useRef, useState, type CSSProperties } from 'react';
import { ChevronLeft, ChevronRight, Music2, Pause, Play, Shuffle, SkipBack, SkipForward } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { tracks, type Track } from '@/data/tracks';
import { useSound } from '@/hooks/useSound';
import '@/styles/on-repeat.css';

const radians = Math.PI / 180;
const goldenAngle = Math.PI * (3 - Math.sqrt(5));
const compactQuery = '(width < 640px)';
const motionQuery = '(prefers-reduced-motion: reduce)';
const portrait = `${import.meta.env.BASE_URL}portrait/listening-at-dusk.webp`;
const sky = `${import.meta.env.BASE_URL}portrait/sky.webp`;

const desktop = { width: 1140, height: 655, radiusY: 217, radiusZ: 205 };
const mobile = { width: 585, height: 560, radiusY: 164, radiusZ: 125 };

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const shortestTurn = (from: number, to: number) => ((to - from + 540) % 360 + 360) % 360 - 180;

function positionsFor(count: number) {
  // Start with a slot near the equator so the first record can lead on load.
  return Array.from({ length: count }, (_, index) => {
    const slot = (index + Math.floor(count / 2)) % count;
    const y = 2 * (slot + .5) / count - 1;
    const latitudeWidth = Math.sqrt(1 - y * y);
    const longitude = slot * goldenAngle + .46;
    let x = Math.sin(longitude) * latitudeWidth;
    const z = Math.cos(longitude) * latitudeWidth;
    if (Math.abs(z) < .15 && Math.abs(x) < .45) x = x < 0 ? -.49 : .49;

    return {
      x, y, z,
      roll: (index * 73 % 23) - 11, scale: .87 + (index * 37 % 24) / 100,
    };
  });
}

function frontAngle(point: ReturnType<typeof positionsFor>[number]) {
  return {
    turn: -Math.atan2(point.x, point.z) / radians - 24,
    tilt: clamp(Math.atan2(point.y, Math.hypot(point.x, point.z)) / radians, -28, 28),
  };
}

const leafPositions = [
  [-444, -168, 95], [395, -135, -100], [-332, 110, -120],
  [470, 106, 75], [204, -227, -75], [-135, 196, 140],
];

function RecordCard({ track, index }: { track: Track; index: number }) {
  return (
    <div className="repeat-record" data-record={index}
      style={{ '--record-tint': track.tint, '--record-angle': `${index * 37 + 14}deg` } as CSSProperties}>
      <div className="repeat-record-face">
        <div className="repeat-cover">
          {track.cover ? <img src={track.cover} alt="" width={118} height={110} loading="lazy" decoding="async" /> : <i />}
        </div>
        <div className="repeat-record-info">
          <strong>{track.title}</strong>
          <span>{track.artist}</span>
        </div>
        <div className="repeat-progress"><i /></div>
        <div className="repeat-glyphs">
          <Shuffle /><SkipBack />
          <span className="repeat-play"><Play /><Pause /></span>
          <SkipForward />
        </div>
      </div>
    </div>
  );
}

export function OnRepeatOrbit() {
  const heading = useId();
  const stageRef = useRef<HTMLDivElement>(null);
  const [frontIndex, setFrontIndex] = useState(0);
  const [announcement, setAnnouncement] = useState('');
  const stepTrack = useRef<(step: number) => void>();
  const { playTap } = useSound();
  const tap = useRef(playTap);
  useEffect(() => { tap.current = playTap; }, [playTap]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const picture = stage.querySelector<HTMLElement>('.repeat-portrait');
    if (!picture) return;
    const cards = Array.from(stage.querySelectorAll<HTMLElement>('[data-record]'));
    const leaves = Array.from(stage.querySelectorAll<SVGSVGElement>('.repeat-leaf'));
    const compact = window.matchMedia(compactQuery);
    const motion = window.matchMedia(motionQuery);

    let geometry = desktop;
    const positions = positionsFor(cards.length);
    let radiusX = 0;
    let turn = -25;
    let tilt = -10;
    let focused = -1;
    let request = 0;
    let visible = false;
    let previous = 0;
    let elapsed = 0;
    let hovering = false;
    let tempo = 5;
    let coast = 0;
    let featured: { index: number; turn: number } | undefined;
    let clickTarget: { turn: number; tilt: number; elapsed: number; fromTurn: number; fromTilt: number } | undefined;
    let pointer: { id: number; startX: number; startY: number; x: number; y: number; time: number; record: number; dragging: boolean } | undefined;
    let cursorX = 0;
    let cursorY = 0;
    let pictureX = 0;
    let pictureY = 0;
    let lastTick = -Infinity;
    let lastAnnouncement = -Infinity;
    let announcementTimer: number | undefined;

    function announce(index: number) {
      window.clearTimeout(announcementTimer);
      const publish = () => {
        lastAnnouncement = performance.now();
        setAnnouncement(`${tracks[index].title} / ${tracks[index].artist}`);
      };
      const delay = 1000 - (performance.now() - lastAnnouncement);
      if (delay > 0) announcementTimer = window.setTimeout(publish, delay);
      else publish();
    }

    function draw(delta: number) {
      const turnCos = Math.cos(turn * radians);
      const turnSin = Math.sin(turn * radians);
      const tiltCos = Math.cos(tilt * radians);
      const tiltSin = Math.sin(tilt * radians);
      let lead = 0;
      let deepest = -Infinity;
      let currentDepth = -Infinity;

      positions.forEach((point, index) => {
        const x = point.x * turnCos + point.z * turnSin;
        const turnZ = point.z * turnCos - point.x * turnSin;
        const y = point.y * tiltCos - turnZ * tiltSin;
        const depth = turnZ * tiltCos + point.y * tiltSin;
        if (depth > deepest) { deepest = depth; lead = index; }
        if (index === focused) currentDepth = depth;
        const card = cards[index];
        // Rotate on a unit sphere first so the orbit keeps its full width at every angle.
        card.style.transform = `translate3d(${x * radiusX}px,${y * geometry.radiusY}px,${depth * geometry.radiusZ}px)
          rotateY(${x * 27}deg) rotateX(${y * -13}deg)
          rotateZ(${point.roll}deg) scale(${point.scale * .84})`;
        const light = clamp(.5 + depth * .43, 0, 1) ** 1.2;
        card.style.setProperty('--record-alpha', String(.28 + .72 * light));
        card.style.setProperty('--record-light', String(.65 + .35 * light));
      });

      if (featured) lead = featured.index;
      if (lead !== focused && (featured || focused < 0 || deepest > currentDepth + .08)) {
        const hadFront = focused >= 0;
        cards[focused]?.removeAttribute('data-front');
        focused = lead;
        cards[lead].dataset.front = '';
        setFrontIndex(lead);
        announce(lead);
        if (hadFront && performance.now() - lastTick >= 120) {
          lastTick = performance.now();
          tap.current('boardHover');
        }
      }
      const easing = 1 - Math.exp(-delta * 10);
      pictureX += (cursorX - pictureX) * easing;
      pictureY += (cursorY - pictureY) * easing;
      picture!.style.transform = `translate3d(calc(-50% + ${pictureX}px),${pictureY}px,0)`;
      leaves.forEach((leaf, index) => {
        const [x, y, z] = leafPositions[index];
        const phase = motion.matches ? 0 : elapsed * (.73 + index * .075);
        const sway = motion.matches ? 0 : 18 * Math.sin(phase + index);
        const rise = motion.matches ? 0 : 14 * Math.cos(phase * .8 + index);
        leaf.style.transform = `translate3d(${x * geometry.width / desktop.width + sway + pictureX * .7}px,
          ${y * geometry.height / desktop.height + rise + pictureY * .5}px,${z}px) rotate(${index * 48 + sway}deg)`;
      });
    }

    function frame(now: number) {
      request = 0;
      const delta = previous ? clamp((now - previous) / 1000, 0, .05) : 0;
      previous = now;
      elapsed += delta;

      if (clickTarget) {
        clickTarget.elapsed += delta;
        const t = clickTarget.elapsed / .7;
        const progress = t >= 1 ? 1 : 1 - (1 + 8 * t) * Math.exp(-8 * t);
        turn = clickTarget.fromTurn + (clickTarget.turn - clickTarget.fromTurn) * progress;
        tilt = clickTarget.fromTilt + (clickTarget.tilt - clickTarget.fromTilt) * progress;
        if (t >= 1) clickTarget = undefined;
      } else if (!motion.matches && !pointer) {
        tempo += ((hovering ? 1.5 : 5) - tempo) * (1 - Math.exp(-delta * 7.5));
        turn = (turn + (tempo + coast) * delta) % 360;
        coast *= Math.exp(-delta * 3);
        if (featured && Math.abs(shortestTurn(featured.turn, turn)) >= 18) featured = undefined;
      }

      draw(delta);
      if (!motion.matches) schedule();
    }

    function schedule() {
      if (!request && visible && !document.hidden) request = window.requestAnimationFrame(frame);
    }

    function sync() {
      stage!.dataset.running = String(visible && !document.hidden && !motion.matches);
      if (!visible || document.hidden) {
        window.cancelAnimationFrame(request);
        request = previous = 0;
      } else schedule();
    }

    function setLayout() {
      geometry = compact.matches ? mobile : desktop;
      const scale = Math.min(stage!.clientWidth / geometry.width, stage!.clientHeight / geometry.height);
      if (!scale) return;
      radiusX = stage!.clientWidth / (2 * scale) - 78;
      stage!.style.setProperty('--orbit-scale', String(scale));
      stage!.style.setProperty('--orbit-width', `${geometry.width}px`);
      stage!.style.setProperty('--orbit-height', `${geometry.height}px`);
      schedule();
    }

    function settle(index: number) {
      const angle = frontAngle(positions[index]);
      coast = 0;
      if (motion.matches) {
        turn = angle.turn;
        tilt = angle.tilt;
        featured = { index, turn };
      } else {
        const targetTurn = turn + shortestTurn(turn, angle.turn);
        clickTarget = { turn: targetTurn, tilt: angle.tilt, elapsed: 0, fromTurn: turn, fromTilt: tilt };
        featured = { index, turn: targetTurn };
      }
      schedule();
    }

    function down(event: PointerEvent) {
      if (!event.isPrimary || event.button !== 0) return;
      const record = event.target instanceof Element ? event.target.closest<HTMLElement>('[data-record]') : null;
      clickTarget = undefined;
      featured = undefined;
      coast = 0;
      pointer = { id: event.pointerId, startX: event.clientX, startY: event.clientY, x: event.clientX,
        y: event.clientY, time: event.timeStamp, record: Number(record?.dataset.record ?? -1), dragging: false };
    }

    function move(event: PointerEvent) {
      if (event.pointerType === 'mouse' && !motion.matches) {
        const bounds = stage!.getBoundingClientRect();
        cursorX = clamp((event.clientX - bounds.left) / bounds.width - .5, -.5, .5) * 12;
        cursorY = clamp((event.clientY - bounds.top) / bounds.height - .5, -.5, .5) * 12;
      }
      if (pointer?.id !== event.pointerId) return;
      if (!pointer.dragging) {
        const dx = Math.abs(event.clientX - pointer.startX);
        const dy = Math.abs(event.clientY - pointer.startY);
        if (Math.max(dx, dy) < 6 || (event.pointerType === 'touch' && dx < dy)) return;
        pointer.dragging = true;
        stage!.setPointerCapture(event.pointerId);
        stage!.dataset.dragging = '';
      }
      const dx = (event.clientX - pointer.x) * .32;
      const dy = (event.clientY - pointer.y) * .21;
      turn += dx;
      tilt = clamp(tilt - dy, -28, 28);
      coast = clamp(dx * 1000 / Math.max(12, event.timeStamp - pointer.time), -85, 85);
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      pointer.time = event.timeStamp;
      schedule();
    }

    function end(event: PointerEvent) {
      if (pointer?.id !== event.pointerId) return;
      const { dragging, record, time } = pointer;
      pointer = undefined;
      delete stage!.dataset.dragging;
      if (stage!.hasPointerCapture(event.pointerId)) stage!.releasePointerCapture(event.pointerId);
      if (event.timeStamp - time > 100 || event.type !== 'pointerup') coast = 0;
      if (!dragging && record >= 0 && event.type === 'pointerup') settle(record);
      schedule();
    }

    function keydown(event: KeyboardEvent) {
      if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) return;
      event.preventDefault();
      clickTarget = undefined;
      featured = undefined;
      coast = 0;
      if (event.key === 'ArrowLeft') turn -= 18;
      if (event.key === 'ArrowRight') turn += 18;
      if (event.key === 'ArrowUp') tilt = clamp(tilt + 9, -28, 28);
      if (event.key === 'ArrowDown') tilt = clamp(tilt - 9, -28, 28);
      schedule();
    }

    const enter = () => { hovering = true; };
    const leave = () => { hovering = false; cursorX = cursorY = 0; };
    function motionChanged() {
      if (motion.matches) {
        clickTarget = undefined;
        featured = undefined;
        turn = -25;
        tilt = -10;
        cursorX = cursorY = pictureX = pictureY = 0;
      }
      sync();
    }

    stepTrack.current = step => settle(((featured?.index ?? Math.max(0, focused)) + step + cards.length) % cards.length);
    setLayout();
    if (!motion.matches) {
      ({ turn, tilt } = frontAngle(positions[0]));
      featured = { index: 0, turn };
    }
    draw(0);
    const viewport = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); });
    const resize = new ResizeObserver(setLayout);
    viewport.observe(stage);
    resize.observe(stage);
    compact.addEventListener('change', setLayout);
    motion.addEventListener('change', motionChanged);
    document.addEventListener('visibilitychange', sync);
    stage.addEventListener('pointerenter', enter);
    stage.addEventListener('pointerleave', leave);
    stage.addEventListener('pointerdown', down);
    stage.addEventListener('pointermove', move);
    stage.addEventListener('lostpointercapture', end);
    window.addEventListener('pointerup', end);
    window.addEventListener('pointercancel', end);
    stage.addEventListener('keydown', keydown);

    return () => {
      stepTrack.current = undefined;
      viewport.disconnect();
      resize.disconnect();
      window.cancelAnimationFrame(request);
      window.clearTimeout(announcementTimer);
      compact.removeEventListener('change', setLayout);
      motion.removeEventListener('change', motionChanged);
      document.removeEventListener('visibilitychange', sync);
      stage.removeEventListener('pointerenter', enter);
      stage.removeEventListener('pointerleave', leave);
      stage.removeEventListener('pointerdown', down);
      stage.removeEventListener('pointermove', move);
      stage.removeEventListener('lostpointercapture', end);
      window.removeEventListener('pointerup', end);
      window.removeEventListener('pointercancel', end);
      stage.removeEventListener('keydown', keydown);
    };
  }, []);

  const front = tracks[frontIndex];

  return (
    <section id="on-repeat" className="repeat-section" aria-labelledby={heading} tabIndex={-1}>
      <Container className="repeat-interior">
        <div className="work-card repeat-card">
          <header className="repeat-heading">
            <Music2 size={19} aria-hidden="true" />
            <h2 id={heading} className="work-display">On repeat</h2>
            <span className="repeat-count micro">{tracks.length} tracks</span>
            <span className="repeat-instruction micro">Drag orbit</span>
          </header>
          <div ref={stageRef} className="repeat-stage" role="group" aria-label="Music orbit: drag or use arrow keys" tabIndex={0}>
            <div className="repeat-sky" aria-hidden="true">
              <img src={sky} alt="" width={1672} height={941} loading="lazy" decoding="async" />
            </div>
            <div className="repeat-world" aria-hidden="true">
              <div className="repeat-records">
                {tracks.map((track, index) => <RecordCard track={track} index={index} key={track.id} />)}
              </div>
              <img className="repeat-portrait" src={portrait} alt="" loading="lazy" decoding="async" width={1121} height={1403} />
              {leafPositions.map(([x, y]) => (
                <svg key={x + y} className="repeat-leaf" viewBox="0 0 36 18">
                  <path fill="#8d8842" d="M2 15C8 3 24-3 34 3C25 14 14 18 2 15Z" />
                  <path fill="#4f5022" d="M2 15C11 12 22 7 34 3C25 14 14 18 2 15Z" />
                  <path fill="none" stroke="#bbb16b" strokeWidth=".65" d="M0 17 30 5" />
                </svg>
              ))}
            </div>
          </div>
          <ul className="sr-only" aria-label="Tracks">
            {tracks.map(track => <li key={track.id}>{track.title} / {track.artist}</li>)}
          </ul>
          <footer className="repeat-footer micro">
            <span><strong>{front.title}</strong><span> / {front.artist}</span></span>
            <span>{String(frontIndex + 1).padStart(2, '0')} / {String(tracks.length).padStart(2, '0')}</span>
          </footer>
          <div className="repeat-controls">
            <button className="bar-control" type="button" aria-label="Previous track" onClick={() => stepTrack.current?.(-1)}><ChevronLeft size={18} /></button>
            <button className="bar-control" type="button" aria-label="Next track" onClick={() => stepTrack.current?.(1)}><ChevronRight size={18} /></button>
          </div>
          <p className="sr-only" aria-live="polite">{announcement}</p>
        </div>
      </Container>
    </section>
  );
}
