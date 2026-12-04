"use client";

import * as React from "react";
import {
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useTransform,
  animate,
  type AnimationPlaybackControls,
} from "framer-motion";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { ChevronDown, ChevronUp } from "lucide-react";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/* ─── Types ─────────────────────────────────────────────────── */

export interface BeforeAfterCardProps {
  /** Fully revealed “after” image URL. */
  afterSrc: string;
  /** Optional dedicated “before” image. When omitted, `afterSrc` is shown desaturated. */
  beforeSrc?: string;
  afterAlt?: string;
  beforeAlt?: string;
  /**
   * Corner label on the before side. Pass `""` to hide.
   * @default "Before"
   */
  beforeLabel?: string;
  /**
   * Corner label on the after side. Pass `""` to hide.
   * @default "After"
   */
  afterLabel?: string;
  /** Optional line under the frame. */
  caption?: string;
  /**
   * Wipe axis. Horizontal = left/right. Vertical = top/bottom.
   * @default "horizontal"
   */
  orientation?: "horizontal" | "vertical";
  /**
   * Uncontrolled start position, 0 to 100.
   * 0 = fully before, 100 = fully after.
   * @default 50
   */
  defaultPosition?: number;
  /** Controlled position, 0 to 100. */
  position?: number;
  onPositionChange?: (position: number) => void;
  onActivate?: () => void;
  /** Show a live percent near the handle. @default true */
  showPercent?: boolean;
  handleLabel?: string;
  /**
   * One-shot idle demo that gently scrubs the handle on first mount.
   * @default true
   */
  autoDemo?: boolean;
  className?: string;
}

/* ─── Constants ─────────────────────────────────────────────── */

const KEY_STEP = 2;
const EASE_OUT: [number, number, number, number] = [0.23, 1, 0.32, 1];

function clamp01(n: number) {
  return Math.min(1, Math.max(0, n));
}

function trackPosition(ratio: number, handleInset: number) {
  const inset = handleInset * (1 - 2 * ratio);
  return `calc(${ratio * 100}% ${inset < 0 ? "-" : "+"} ${Math.abs(inset)}px)`;
}

/* ─── Component ─────────────────────────────────────────────── */

/**
 * Before / After Card
 *
 * Photographic wipe driven by a motion value → clip-path so scrubbing stays
 * off the React render path. The percent badge updates via a DOM ref during drag.
 *
 * Reveal model: the after layer is clipped in from the left/top, so dragging
 * toward after paints color over the before grade.
 */
export function BeforeAfterCard({
  afterSrc,
  beforeSrc,
  afterAlt = "After",
  beforeAlt = "Before",
  beforeLabel = "Before",
  afterLabel = "After",
  caption,
  orientation = "horizontal",
  defaultPosition = 50,
  position,
  onPositionChange,
  onActivate,
  showPercent = true,
  handleLabel,
  autoDemo = true,
  className,
}: BeforeAfterCardProps) {
  const reduceMotion = useReducedMotion();
  const percentRef = React.useRef<HTMLSpanElement>(null);
  const drag = React.useRef<AbortController | null>(null);
  const demoRan = React.useRef(false);
  const demoControls = React.useRef<AnimationPlaybackControls | null>(null);

  const isVertical = orientation === "vertical";
  const handleInset = handleLabel ? 28 : 12;
  const isControlled = position !== undefined;
  const initial = clamp01((isControlled ? position : defaultPosition) / 100);
  const showBeforeLabel = (beforeLabel ?? "").trim().length > 0;
  const showAfterLabel = (afterLabel ?? "").trim().length > 0;

  const wipe = useMotionValue(initial);
  const [a11yValue, setA11yValue] = React.useState(() =>
    Math.round(initial * 100),
  );
  const [pressed, setPressed] = React.useState(false);

  React.useEffect(() => () => drag.current?.abort(), []);

  // Keep the live percent on a ref during scrub, no React re-render per frame.
  useMotionValueEvent(wipe, "change", (v) => {
    const pct = Math.round(clamp01(v) * 100);
    if (percentRef.current) percentRef.current.textContent = String(pct);
    if (!drag.current) setA11yValue(pct);
  });

  // Controlled: position prop is source of truth (including mid-drag echoes).
  React.useEffect(() => {
    if (!isControlled) return;
    wipe.set(clamp01(position / 100));
  }, [isControlled, position, wipe]);

  // One-shot auto demo, teaches the gesture, then rests.
  React.useEffect(() => {
    if (!autoDemo || reduceMotion || isControlled || demoRan.current) return;
    demoRan.current = true;
    const from = clamp01(defaultPosition / 100);
    demoControls.current = animate(wipe, [from, Math.min(1, from + 0.22), from], {
      duration: 1.65,
      times: [0, 0.55, 1],
      ease: EASE_OUT,
      delay: 0.45,
    });
    return () => {
      demoControls.current?.stop();
      demoControls.current = null;
    };
  }, [autoDemo, reduceMotion, isControlled, defaultPosition, wipe]);

  // After sits on top and is revealed as position increases.
  const clipPath = useTransform(wipe, (v) => {
    const remaining = 1 - clamp01(v);
    const inset = remaining === 0 || remaining === 1 ? `${remaining * 100}%` : trackPosition(remaining, handleInset);
    return isVertical
      ? `inset(0 0 ${inset} 0)`
      : `inset(0 ${inset} 0 0)`;
  });
  const beforeClipPath = useTransform(wipe, (v) => {
    const ratio = clamp01(v);
    const inset = ratio === 0 || ratio === 1 ? `${ratio * 100}%` : trackPosition(ratio, handleInset);
    return isVertical ? `inset(${inset} 0 0 0)` : `inset(0 0 0 ${inset})`;
  });

  const handlePosition = useTransform(wipe, (v) => trackPosition(clamp01(v), handleInset));
  const dividerOpacity = useTransform(wipe, (v) => (v > 0 && v < 1 ? 1 : 0));

  const stopDemo = () => {
    if (!demoControls.current) return;
    demoControls.current.stop();
    demoControls.current = null;
  };

  const commit = (next01: number) => {
    const clamped = clamp01(next01);
    const pct = Math.round(clamped * 100);
    if (isControlled) {
      // Parent owns the value, only notify; the sync effect drives wipe.
      onPositionChange?.(pct);
      return;
    }
    wipe.set(clamped);
    onPositionChange?.(pct);
  };

  const pointerAxis = (event: { clientX: number; clientY: number }) =>
    isVertical ? event.clientY : event.clientX;

  const trackBounds = (frame: HTMLDivElement) => {
    const rect = frame.getBoundingClientRect();
    return {
      start: (isVertical ? rect.top : rect.left) + handleInset,
      length: Math.max(1, (isVertical ? rect.height : rect.width) - handleInset * 2),
    };
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!e.isPrimary || e.button !== 0 || drag.current) return;
    stopDemo();
    const frame = e.currentTarget;
    const { start, length } = trackBounds(frame);
    const pointer = pointerAxis(e);
    const pointerId = e.pointerId;
    const grabbedHandle = e.target instanceof Element && e.target.closest("[data-slider-handle]");
    const grabOffset = grabbedHandle ? pointer - (start + wipe.get() * length) : 0;
    const controller = new AbortController();
    const options = { signal: controller.signal, passive: true };
    let moved = false;
    drag.current = controller;
    setPressed(true);

    const update = (coordinate: number) => {
      const bounds = trackBounds(frame);
      commit((coordinate - grabOffset - bounds.start) / bounds.length);
    };
    const finish = () => {
      controller.abort();
      drag.current = null;
      setPressed(false);
      setA11yValue(Math.round(clamp01(wipe.get()) * 100));
    };

    window.addEventListener("pointermove", event => {
      if (event.pointerId !== pointerId) return;
      const coordinate = pointerAxis(event);
      if (event.pointerType === "touch" && !moved && Math.abs(coordinate - pointer) < 6) return;
      moved = true;
      update(coordinate);
    }, options);
    window.addEventListener("pointerup", event => {
      if (event.pointerId !== pointerId) return;
      update(pointerAxis(event));
      finish();
      if (event.pointerType !== "mouse") onActivate?.();
    }, options);
    window.addEventListener("pointercancel", event => {
      if (event.pointerId === pointerId) finish();
    }, options);
    window.addEventListener("blur", finish, options);

    if (e.pointerType === "mouse") {
      onActivate?.();
      frame.focus({ preventScroll: true });
      if (!grabbedHandle) update(pointer);
    }
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const current = wipe.get();
    let next: number | null = null;
    const backward =
      e.key === "ArrowLeft" || e.key === "ArrowUp";
    const forward =
      e.key === "ArrowRight" || e.key === "ArrowDown";

    if (backward) next = current - KEY_STEP / 100;
    else if (forward) next = current + KEY_STEP / 100;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = 1;
    else if (e.key === "PageDown") next = current - 0.1;
    else if (e.key === "PageUp") next = current + 0.1;

    if (next === null) return;
    e.preventDefault();
    if (!e.repeat) onActivate?.();
    stopDemo();
    commit(next);
  };

  const beforeImageSrc = beforeSrc ?? afterSrc;

  return (
    <figure className={cn("w-full", className)}>
      <div
        role="slider"
        tabIndex={0}
        aria-orientation={orientation}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={a11yValue}
        aria-valuetext={`${a11yValue}% after`}
        aria-label="Compare before and after"
        onPointerDown={onPointerDown}
        onKeyDown={onKeyDown}
        className={cn(
          "group relative isolate aspect-[3/4] w-full overflow-hidden focus-visible:outline-none",
          isVertical ? "cursor-ns-resize" : "cursor-ew-resize",
          isVertical ? "touch-pan-x select-none" : "touch-pan-y select-none",
        )}
      >
        <motion.div className="absolute inset-0" style={{ clipPath: beforeClipPath }}>
          <img
            src={beforeImageSrc}
            alt={beforeAlt}
            draggable={false}
            decoding="async"
            className={cn(
              "h-full w-full object-cover",
              !beforeSrc && "grayscale contrast-[0.92] brightness-[0.88]",
            )}
          />
        </motion.div>

        {/* After (clipped reveal) */}
        <motion.div className="absolute inset-0" style={{ clipPath }}>
          <img
            src={afterSrc}
            alt={afterAlt}
            draggable={false}
            decoding="async"
            className="h-full w-full object-cover"
          />
        </motion.div>

        {/*
          Corner labels, fixed opacity so mid-position never blanks both.

          Each label sits on the side its own layer occupies. The after layer
          is clipped in from the left (top, when vertical), so "after" belongs
          bottom-left and "before" bottom-right, not the other way round. The
          old placement was inverted and read as correct only because the
          sample images were two near-identical grey landscapes; with a graded
          photo under it, the card labelled the colour half "before".
        */}
        {showBeforeLabel ? (
          <span
            className={cn(
              "pointer-events-none absolute z-10 text-[11px] font-medium uppercase tracking-[0.18em] text-white/90",
              isVertical ? "bottom-3.5 left-3.5" : "bottom-3.5 right-3.5",
            )}
          >
            {beforeLabel}
          </span>
        ) : null}
        {showAfterLabel ? (
          <span
            className={cn(
              "pointer-events-none absolute z-10 text-[11px] font-medium uppercase tracking-[0.18em] text-white/90",
              isVertical ? "left-3.5 top-3.5" : "bottom-3.5 left-3.5",
            )}
          >
            {afterLabel}
          </span>
        ) : null}

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20"
          style={{
            maskImage: `url("${afterSrc}")`,
            maskSize: "cover",
            maskPosition: "center",
            maskRepeat: "no-repeat",
            maskMode: "alpha",
          }}
        >
          <motion.div
            className={cn("absolute bg-white", isVertical ? "inset-x-0 h-0.5" : "inset-y-0 w-0.5")}
            style={{
              ...(isVertical ? { top: handlePosition, y: "-50%" } : { left: handlePosition, x: "-50%" }),
              opacity: dividerOpacity,
              maskImage: handleLabel
                ? `linear-gradient(to ${isVertical ? "right" : "bottom"}, black calc(50% - 22px), transparent calc(50% - 22px), transparent calc(50% + 22px), black calc(50% + 22px))`
                : undefined,
            }}
          />
        </div>

        {/* The larger hit area keeps the narrow grip easy to grab. */}
        <motion.div
          data-slider-handle
          aria-hidden="true"
          className={cn(
            "absolute z-30 grid place-items-center",
            handleLabel ? "size-14" : "size-12",
            pressed ? "cursor-grabbing" : "cursor-grab",
          )}
          style={{
            left: isVertical ? "50%" : handlePosition,
            top: isVertical ? handlePosition : "50%",
            x: "-50%",
            y: "-50%",
          }}
        >
          {handleLabel ? (
            <span className={cn(
              "micro pointer-events-none flex flex-col items-center gap-0.5 whitespace-nowrap text-white",
              "[filter:drop-shadow(0_1px_2px_#111)]",
              "group-focus-visible:font-bold",
              !isVertical && "-rotate-90",
            )}>
              <ChevronUp size={16} strokeWidth={2.5} />
              <span className="italic">{handleLabel}</span>
              <ChevronDown size={16} strokeWidth={2.5} />
            </span>
          ) : (
            <span className={cn(
              "pointer-events-none flex items-center justify-center gap-1 rounded-[4px]",
              "border border-black/15 bg-white text-neutral-800 shadow-md",
              "group-focus-visible:ring-2 group-focus-visible:ring-neutral-800 group-focus-visible:ring-inset",
              isVertical ? "h-6 w-12" : "h-12 w-6 flex-col",
            )}>
              <HandleChevrons vertical={isVertical} />
              {showPercent && (
                <span className="text-[9px] font-medium leading-none tabular-nums">
                  <span ref={percentRef}>{a11yValue}</span>%
                </span>
              )}
            </span>
          )}
        </motion.div>
      </div>

      {caption ? (
        <figcaption className="mt-3 px-1 text-center text-[13px] leading-relaxed text-neutral-500 dark:text-white/45">
          {caption}
        </figcaption>
      ) : null}
    </figure>
  );
}

function HandleChevrons({ vertical }: { vertical: boolean }) {
  return (
    <svg
      width={vertical ? 12 : 16}
      height={vertical ? 16 : 12}
      viewBox={vertical ? "0 0 12 16" : "0 0 16 12"}
      fill="none"
      aria-hidden
    >
      {vertical ? (
        <>
          <path d="M6 1.25L10.25 5.75H1.75L6 1.25Z" fill="currentColor" />
          <path d="M6 14.75L1.75 10.25H10.25L6 14.75Z" fill="currentColor" />
        </>
      ) : (
        <>
          <path d="M1.25 6L5.75 1.75V10.25L1.25 6Z" fill="currentColor" />
          <path d="M14.75 6L10.25 1.75V10.25L14.75 6Z" fill="currentColor" />
        </>
      )}
    </svg>
  );
}
