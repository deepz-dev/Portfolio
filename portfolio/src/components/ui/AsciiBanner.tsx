import { useEffect, useRef, useState } from 'react';
import { mount } from 'ascii.rest';
import { useTheme } from '@/hooks/useTheme';
import { cyanStormPiece } from '@/lib/cyanStormPiece';
import { cn } from '@/lib/utils';

export interface AsciiBannerProps {
  refImageSrc: string;
  alt: string;
  className?: string;
}

const COLS = 220;
const ROWS = 88;
const ASCII_RAMP = ' .:-=+*#%@';
const RAMP_LEN = ASCII_RAMP.length;

interface ValleySampleData {
  r: Uint8Array;
  g: Uint8Array;
  b: Uint8Array;
  lum: Float32Array;
  isGrass: Uint8Array;
  isSkyOrCloud: Uint8Array;
}

export function AsciiBanner({ refImageSrc, alt, className }: AsciiBannerProps) {
  const stormCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const valleyCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const { theme } = useTheme();
  const [valleyData, setValleyData] = useState<ValleySampleData | null>(null);

  // Sample ref.webp once for the light-mode calm breezy mountain ASCII banner
  useEffect(() => {
    let cancelled = false;
    const img = new Image();
    img.src = refImageSrc;
    img.onload = () => {
      if (cancelled) return;
      const offscreen = document.createElement('canvas');
      offscreen.width = COLS;
      offscreen.height = ROWS;
      const ctx = offscreen.getContext('2d');
      if (!ctx) return;

      ctx.drawImage(img, 0, 0, COLS, ROWS);
      const pixels = ctx.getImageData(0, 0, COLS, ROWS).data;

      const total = COLS * ROWS;
      const rArr = new Uint8Array(total);
      const gArr = new Uint8Array(total);
      const bArr = new Uint8Array(total);
      const lum = new Float32Array(total);
      const isGrass = new Uint8Array(total);
      const isSkyOrCloud = new Uint8Array(total);

      for (let row = 0; row < ROWS; row++) {
        for (let col = 0; col < COLS; col++) {
          const i = row * COLS + col;
          const idx = i * 4;
          const r = pixels[idx];
          const g = pixels[idx + 1];
          const b = pixels[idx + 2];

          rArr[i] = r;
          gArr[i] = g;
          bArr[i] = b;
          lum[i] = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;

          const skyBand = row < ROWS * 0.42;
          if (skyBand && (b >= g * 0.94 || (r > 195 && g > 195 && b > 195))) {
            isSkyOrCloud[i] = 1;
          } else if (g > r * 1.03 && g > b * 1.06) {
            isGrass[i] = 1;
          }
        }
      }

      setValleyData({
        r: rArr,
        g: gArr,
        b: bArr,
        lum,
        isGrass,
        isSkyOrCloud,
      });
    };

    return () => {
      cancelled = true;
    };
  }, [refImageSrc]);

  // Dark Mode: mount ascii.rest piece (#44ccee thunderstorm + rolling hills)
  useEffect(() => {
    if (theme !== 'dark') return;
    const el = stormCanvasRef.current;
    if (!el) return;

    const stop = mount(el, cyanStormPiece);
    return () => {
      stop();
    };
  }, [theme]);

  // Light Mode: calm breezy mountain (ref.webp in bright HD OG-color ASCII)
  useEffect(() => {
    if (theme !== 'light') return;
    const canvas = valleyCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cellW = 6;
    const cellH = 8;
    const logicalW = COLS * cellW;
    const logicalH = ROWS * cellH;

    canvas.width = logicalW * dpr;
    canvas.height = logicalH * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'center';
    ctx.font = '700 8.5px "JetBrains Mono", ui-monospace, monospace';

    const drawValleyLight = (t: number) => {
      ctx.fillStyle = '#e8f5fb';
      ctx.fillRect(0, 0, logicalW, logicalH);

      if (!valleyData) return;

      const cloudShift = t * 1.1;
      const { r: rArr, g: gArr, b: bArr, lum, isGrass, isSkyOrCloud } = valleyData;

      for (let row = 0; row < ROWS; row++) {
        const cy = row * cellH + cellH * 0.5;
        for (let col = 0; col < COLS; col++) {
          const k = row * COLS + col;
          let sampleIdx = k;
          let gain = 1;

          if (isSkyOrCloud[k]) {
            const shiftedCol =
              (((col - Math.floor(cloudShift)) % COLS) + COLS) % COLS;
            const cand = row * COLS + shiftedCol;
            if (isSkyOrCloud[cand]) {
              sampleIdx = cand;
            }
            gain = 0.98 + 0.05 * Math.sin(col * 0.06 - t * 1.1 + row * 0.1);
          } else if (isGrass[k]) {
            const breeze =
              Math.sin(col * 0.12 - t * 2.0 + row * 0.08) * 0.65 +
              Math.cos(col * 0.05 + t * 1.2 - row * 0.04) * 0.35;
            const swayOffset = breeze > 0.68 && col + 1 < COLS ? 1 : 0;
            const cand = row * COLS + col + swayOffset;
            if (isGrass[cand]) {
              sampleIdx = cand;
            }
            gain = 0.95 + 0.1 * Math.max(0, breeze);
          }

          let cr = Math.min(255, Math.round(rArr[sampleIdx] * gain));
          let cg = Math.min(255, Math.round(gArr[sampleIdx] * gain));
          let cb = Math.min(255, Math.round(bArr[sampleIdx] * gain));

          if (isSkyOrCloud[k] && lum[sampleIdx] < 0.85) {
            cr = Math.round(cr * 0.68 + 68 * 0.32);
            cg = Math.round(cg * 0.68 + 204 * 0.32);
            cb = Math.round(cb * 0.68 + 238 * 0.32);
          }

          ctx.fillStyle = `rgba(${cr},${cg},${cb},0.36)`;
          ctx.fillRect(col * cellW, row * cellH, cellW, cellH);

          const l = Math.min(1, Math.max(0.1, lum[sampleIdx] * gain));
          const rampIdx = Math.min(
            RAMP_LEN - 1,
            Math.max(1, Math.floor((1 - l * 0.72) * (RAMP_LEN - 1)))
          );
          const ch = ASCII_RAMP[rampIdx];

          const glyphScale = l > 0.78 ? 0.88 : 0.92;
          ctx.fillStyle = `rgb(${Math.round(cr * glyphScale)},${Math.round(cg * glyphScale)},${Math.round(cb * glyphScale)})`;
          ctx.fillText(ch, col * cellW + cellW * 0.5, cy);
        }
      }

      ctx.fillStyle = '#0f3d56';
      for (let i = 0; i < 3; i++) {
        const bx = Math.floor(((t * (3.8 + i * 0.4) + i * 32 + 25) % (COLS + 24)) - 12);
        const by = Math.round(9 + i * 3.5 + Math.sin(t * 0.9 + i * 2) * 1.0);
        const wingUp = Math.sin(t * 6.0 + i * 1.7) > 0;
        const offsets = wingUp
          ? [
              [0, 0],
              [-1, -1],
              [1, -1],
            ]
          : [
              [0, 0],
              [-1, 0],
              [1, 0],
            ];
        for (const [ox, oy] of offsets) {
          const x = bx + ox;
          const y = by + oy;
          if (x >= 0 && x < COLS && y >= 0 && y < ROWS && isSkyOrCloud[y * COLS + x]) {
            ctx.fillText('^', x * cellW + cellW * 0.5, y * cellH + cellH * 0.5);
          }
        }
      }
    };

    const startTime = performance.now();
    let lastTime = 0;
    let rafId = 0;
    const interval = 1000 / 16;

    drawValleyLight(0);
    if (prefersReducedMotion) return;

    const loop = (now: number) => {
      if (now - lastTime >= interval) {
        lastTime = now;
        drawValleyLight((now - startTime) / 1000);
      }
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [theme, valleyData]);

  return (
    <div
      className={cn(
        'relative h-full w-full overflow-hidden',
        theme === 'dark' ? 'bg-[#020609]' : 'bg-[#e8f5fb]',
        className
      )}
    >
      {theme === 'dark' ? (
        <canvas
          key="dark-storm"
          ref={stormCanvasRef}
          role="img"
          aria-label={alt}
          className="h-full w-full object-cover"
        />
      ) : (
        <canvas
          key="light-valley"
          ref={valleyCanvasRef}
          role="img"
          aria-label={alt}
          className="h-full w-full object-cover"
        />
      )}
    </div>
  );
}
