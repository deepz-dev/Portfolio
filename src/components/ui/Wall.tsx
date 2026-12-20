import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { categories, categoryLabels, clusters, skills, type Category, type Skill } from '@/data/skills';
import { highlightedChain } from '@/data/edges';
import { useVerletThreads } from '@/hooks/useVerletThreads';
import { paperShapes } from '@/lib/paperShape';
import { useSound } from '@/hooks/useSound';
import { SkillChecklist, type BoardFilter } from './SkillChecklist';
import { PaperCard } from './PaperCard';
import { ThreadLayer } from './ThreadLayer';
import { CaseFile } from './CaseFile';
import { SoundToggle } from './SoundToggle';

const desktop = '(min-width: 1024px) and (min-height: 540px) and (any-pointer: fine)';

export function Wall() {
  const { playTap } = useSound();
  const reduced = Boolean(useReducedMotion());
  const [compact, setCompact] = useState(() => !window.matchMedia(desktop).matches);
  const [desktopFilter, setDesktopFilter] = useState<BoardFilter>('All');
  const [category, setCategory] = useState<Category>(categories[0]);
  const filter = compact ? category : desktopFilter;
  const swipe = useRef<{ id: number; x: number; y: number }>();
  const [darkBoard, setDarkBoard] = useState(false);
  const [organized, setOrganized] = useState(false);
  const [intro, setIntro] = useState<'waiting' | 'reveal' | 'done'>('waiting');
  const [hovered, setHovered] = useState<string>();
  const [selected, setSelected] = useState<Skill>();
  const frame = useRef<HTMLDivElement>(null);
  const coordinates = useRef<HTMLSpanElement>(null);
  const timers = useRef<number[]>([]);
  const hoverAt = useRef(0);
  const dragged = useRef(false);
  const dragListeners = useRef<AbortController>();
  const twang = useCallback(() => playTap('boardTwang'), [playTap]);
  const springs = useVerletThreads(frame, { filter, organized, focus: selected?.id ?? hovered, staticMode: compact, reduced, twang });
  const visible = useMemo(() => new Set(skills.filter(skill => filter === 'All' || skill.category === filter).map(skill => skill.id)), [filter]);
  const highlighted = selected?.id ?? hovered;
  const chain = useMemo(() => highlighted ? highlightedChain(highlighted) : new Set<string>(), [highlighted]);

  const skipIntro = useCallback(() => {
    timers.current.forEach(timer => window.clearTimeout(timer));
    timers.current = [];
    setIntro('done');
  }, []);

  useEffect(() => {
    const media = window.matchMedia(desktop);
    const update = () => setCompact(!media.matches);
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  function revealCards() {
    if (intro !== 'waiting' || reduced || compact) return;
    setIntro('reveal');
    for (let i = 0; i < categories.length; i++) {
      timers.current.push(window.setTimeout(() => {
        if (frame.current?.dataset.awake === 'true') playTap('boardPin');
      }, i * 105));
    }
    timers.current.push(window.setTimeout(skipIntro, 900));
  }

  useEffect(() => () => timers.current.forEach(timer => window.clearTimeout(timer)), []);
  useEffect(() => () => dragListeners.current?.abort(), [compact]);

  const close = useCallback(() => {
    if (!selected) return;
    setSelected(undefined);
    frame.current?.querySelector<HTMLButtonElement>(`[data-skill-node="${selected.id}"] button`)?.focus({ preventScroll: true });
  }, [selected]);

  useEffect(() => {
    if (!selected) return;
    const escape = (event: KeyboardEvent) => { if (event.key === 'Escape') close(); };
    const outside = (event: globalThis.PointerEvent) => {
      if (event.target instanceof Element && !event.target.closest('.case-note, .case-sheet, .skill-card')) setSelected(undefined);
    };
    window.addEventListener('keydown', escape);
    window.addEventListener('pointerdown', outside);
    return () => {
      window.removeEventListener('keydown', escape);
      window.removeEventListener('pointerdown', outside);
    };
  }, [close, selected]);

  function highlight(skill: Skill, pointer = false) {
    setHovered(skill.id);
    if (pointer && performance.now() - hoverAt.current > 80) {
      hoverAt.current = performance.now();
      playTap('boardHover');
    }
  }

  function changeFilter(value: BoardFilter) {
    skipIntro();
    if (compact && value !== 'All') setCategory(value);
    else setDesktopFilter(value);
    setHovered(undefined);
    setSelected(undefined);
    playTap('boardFilter');
  }

  function stepCategory(direction: number) {
    changeFilter(categories[(categories.indexOf(category) + direction + categories.length) % categories.length]);
  }

  function open(skill: Skill) {
    skipIntro();
    if (!visible.has(skill.id)) {
      if (compact) setCategory(skill.category);
      else setDesktopFilter('All');
    }
    setSelected(skill);
    setHovered(undefined);
    playTap('boardNote');
  }

  function start(event: PointerEvent<HTMLButtonElement>, skill: Skill) {
    dragged.current = false;
    const point = springs.positions.current.get(skill.id);
    const board = frame.current;
    if (compact || reduced || !event.isPrimary || event.pointerType === 'touch' || event.button !== 0 || !point || !board) return;
    const { clientX, clientY, pointerId } = event;
    const origin = { x: point.x, y: point.y };
    dragListeners.current?.abort();
    const controller = new AbortController();
    dragListeners.current = controller;
    const options = { passive: true, signal: controller.signal };
    window.addEventListener('pointermove', move => {
      if (move.pointerId !== pointerId) return;
      const dx = move.clientX - clientX;
      const dy = move.clientY - clientY;
      if (!dragged.current && Math.hypot(dx, dy) < 5) return;
      if (!dragged.current) setSelected(undefined);
      dragged.current = true;
      springs.drag.current = { id: skill.id, x: Math.max(50, Math.min(board.clientWidth - 50, origin.x + dx)),
        y: Math.max(30, Math.min(board.clientHeight - 76, origin.y + dy)) };
      springs.wake.current();
    }, options);
    const finish = () => {
      springs.drag.current = null;
      controller.abort();
      springs.wake.current();
    };
    window.addEventListener('pointerup', up => {
      if (up.pointerId !== pointerId) return;
      const dropped = springs.drag.current;
      if (dropped && up.shiftKey) springs.pinned.current.set(skill.id, { x: dropped.x, y: dropped.y });
      finish();
    }, options);
    window.addEventListener('pointercancel', cancel => {
      if (cancel.pointerId === pointerId) finish();
    }, options);
    window.addEventListener('blur', finish, options);
  }

  function renderCard(skill: Skill) {
    return (
      <div key={skill.id} data-skill-node={skill.id} className="skill-node"
        data-filtered={!visible.has(skill.id)} data-focus={highlighted === skill.id ? 'active' : chain.has(skill.id) ? 'related' : highlighted ? 'dim' : 'idle'}
        style={{ '--slant': `${paperShapes[skill.id].rotation * .45}deg`,
          '--depth': paperShapes[skill.id].depth, '--pin-delay': `${categories.indexOf(skill.category) * 105 + skills.indexOf(skill) % 5 * 20}ms`,
          '--pin-x': `${skill.x * 100}cqw`, '--pin-y': `${skill.y * 100}cqh`,
          '--filter-delay': `${Math.round(Math.abs(skill.x - .5) * 210)}ms` } as CSSProperties}>
        <PaperCard skill={skill} disabled={!visible.has(skill.id)} aria-pressed={selected?.id === skill.id}
          onPointerDown={event => start(event, skill)}
          onPointerEnter={event => { if (event.pointerType !== 'touch') highlight(skill, true); }}
          onPointerLeave={() => setHovered(undefined)}
          onFocus={event => { if (event.currentTarget.matches(':focus-visible')) highlight(skill); }} onBlur={() => setHovered(undefined)}
          onClick={event => { if (!dragged.current || event.detail === 0) open(skill); dragged.current = false; }} />
      </div>
    );
  }

  const anchor = selected && springs.positions.current.get(selected.id);
  const noteStyle: CSSProperties = {};
  if (anchor && frame.current && !compact) {
    const { clientWidth, clientHeight } = frame.current;
    noteStyle.left = Math.max(12, Math.min(clientWidth - 318, anchor.x + (anchor.x > clientWidth * .55 ? -327 : 60)));
    const top = Math.max(10, Math.min(clientHeight - 310, anchor.y - 16));
    noteStyle.top = top;
    noteStyle.maxHeight = clientHeight - top - 8;
  }

  return (
    <div className="case-board" data-intro={reduced ? 'done' : intro} data-compact={compact} data-filter={filter}
      onClickCapture={() => { if (intro !== 'done') skipIntro(); }}>
      <div className="case-main">
        <header className="work-heading" data-enter="heading">
          <h2 className="work-display" id="skills-title">Skills</h2>
          <span className="micro">Stack</span>
          <div className="case-toolbar">
            {!compact && <button type="button" aria-pressed={organized} onClick={() => {
              springs.pinned.current.clear();
              setOrganized(value => !value);
              setSelected(undefined);
              playTap('boardFilter');
            }}>Organize</button>}
            <button type="button" aria-pressed={darkBoard} onClick={() => {
              setDarkBoard(value => !value);
              playTap('boardFilter');
            }}>Dark board</button>
            <SoundToggle />
          </div>
        </header>
        <div className="case-field" data-enter="body" data-dark={darkBoard} ref={frame}
          onAnimationStart={event => {
            if (event.target === event.currentTarget && event.animationName === 'section-enter') revealCards();
          }}
          onPointerMove={event => {
            if (!coordinates.current) return;
            const rect = event.currentTarget.getBoundingClientRect();
            const pad = (value: number) => String(Math.max(0, Math.round(value))).padStart(4, '0');
            coordinates.current.textContent = `X ${pad(event.clientX - rect.left)} Y ${pad(event.clientY - rect.top)}`;
          }}>
          <div className="wall-pool" aria-hidden="true" />
          {!compact && <>
            <ThreadLayer visible={visible} chain={chain} />
            <span className="case-sticky case-handwriting case-paper" aria-hidden="true">from database<br />to pixels.</span>
          </>}
          <SkillChecklist value={filter} onChange={changeFilter} compact={compact} />
          {compact ? <>
            <div className="case-pager">
              <button type="button" aria-label="Previous category" onClick={() => stepCategory(-1)}><ChevronLeft /></button>
              <h3 className="case-tape case-paper" aria-live="polite">
                {category}<small>{categoryLabels[category]}</small>
              </h3>
              <button type="button" aria-label="Next category" onClick={() => stepCategory(1)}><ChevronRight /></button>
            </div>
            <div className="case-cluster" key={category} data-count={visible.size}
              onPointerDown={event => {
                if (event.pointerType !== 'touch') return;
                swipe.current = event.isPrimary ? { id: event.pointerId, x: event.clientX, y: event.clientY } : undefined;
              }}
              onPointerCancel={() => { swipe.current = undefined; }}
              onPointerUp={event => {
                const origin = swipe.current;
                swipe.current = undefined;
                if (origin?.id !== event.pointerId) return;
                const dx = event.clientX - origin.x;
                if (Math.abs(dx) < 44 || Math.abs(dx) < Math.abs(event.clientY - origin.y) * 1.5) return;
                dragged.current = true;
                stepCategory(dx < 0 ? 1 : -1);
              }}>
              <ThreadLayer visible={visible} chain={chain} compact />
              {skills.filter(skill => visible.has(skill.id)).map(renderCard)}
            </div>
          </> : categories.map(category => {
            const { x, y } = clusters[category];
            return <div className="case-cluster" key={category}>
              <h3 className="case-tape case-paper" data-active={filter === category}
                style={{ '--label-x': `${x * 100}%`, '--label-y': `${y * 100}%` } as CSSProperties}>
                {category}<small>{categoryLabels[category]}</small>
              </h3>
              {skills.filter(skill => skill.category === category).map(renderCard)}
            </div>;
          })}
          {selected && <CaseFile key={selected.id} skill={selected} mobile={compact} reduced={reduced}
            style={noteStyle} onClose={close} onJump={open} />}
        </div>
        <div className="board-status micro">
          {compact ? <span>Swipe · Tap a note</span> : <span ref={coordinates} aria-hidden="true">X 0000 Y 0000</span>}
          <span aria-live="polite">{visible.size} / {skills.length} skills</span>
        </div>
      </div>
    </div>
  );
}
