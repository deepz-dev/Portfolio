import type { Env, Frame, Meta, Piece } from 'ascii.rest';

export const cyanStormMeta = {
  name: 'cyan storm',
  category: 'scenes',
  note: 'brooding thunderclouds, rolling dark hills, and #44ccee lightning',
  cols: 200,
  rows: 76,
  cell: 1,
  fps: 15,
  ground: '#020609',
  palette: [
    // deep obsidian & storm slates
    '#04080b',
    '#091117',
    '#101b23',
    '#182732',
    '#223542',
    '#304856',
    '#445f6e',
    '#617c8a',
    '#88a0ad',
    // #44ccee cyan ramp to lightning white
    '#092d38',
    '#0f4759',
    '#17657d',
    '#2289a6',
    '#31add0',
    '#44ccee',
    '#72dcf5',
    '#a8ecfa',
    '#dff9fe',
    '#ffffff',
  ],
} satisfies Meta;

const W = cyanStormMeta.cols;
const H = cyanStormMeta.rows;
const CLOUD_BASE = 34;
const DOTS = ' ·•●';
const COVER = [0, 0.3, 0.6, 1];
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(
  (v) => v / 16 - 0.47
);

const SKY = 0;
const FAR_HILL = 1;
const MID_HILL = 2;
const NEAR_HILL = 3;

function hash(x: number, y: number): number {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function noise(x: number, y: number, period = 0): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const fx = x - xi;
  const fy = y - yi;
  const u = fx * fx * (3 - 2 * fx);
  const v = fy * fy * (3 - 2 * fy);
  let x0 = xi;
  let x1 = xi + 1;
  if (period) {
    x0 = ((xi % period) + period) % period;
    x1 = (x0 + 1) % period;
  }
  const a = hash(x0, yi);
  const b = hash(x1, yi);
  const c = hash(x0, yi + 1);
  const d = hash(x1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

function fbm(x: number, y: number, octaves: number, period = 0): number {
  let s = 0;
  let n = 0;
  let amp = 0.5;
  let f = 1;
  for (let i = 0; i < octaves; i++) {
    s += amp * noise(x * f, y * f, period * f);
    n += amp;
    amp *= 0.5;
    f *= 2;
  }
  return s / n;
}

const clamp = (v: number): number => (v < 0 ? 0 : v > 1 ? 1 : v);
const smooth = (a: number, b: number, v: number): number => {
  const k = clamp((v - a) / (b - a));
  return k * k * (3 - 2 * k);
};
const mix = (a: number, b: number, k: number): number => a + (b - a) * k;
const hex = (s: string): number[] =>
  [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16) / 255);

function segDist(
  px: number,
  py: number,
  ax: number,
  ay: number,
  bx: number,
  by: number
): number {
  const dx = bx - ax;
  const dy = by - ay;
  const k = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1));
  const ex = px - ax - dx * k;
  const ey = py - ay - dy * k;
  return Math.sqrt(ex * ex + ey * ey);
}

interface FlashEvent {
  intensity: number;
  cx: number;
  cy: number;
  inside: number;
  boltField: Float32Array | null;
  boltOn: number;
}

function createCyanStormFrame(): Frame {
  const P = cyanStormMeta.palette.map(hex);
  const N = W * H;
  const out = new Array<string>(N);

  const lut = new Uint8Array(32768).fill(255);
  const nearest = (r: number, g: number, b: number): number => {
    const k =
      (Math.min(31, (r * 31.99) | 0) << 10) |
      (Math.min(31, (g * 31.99) | 0) << 5) |
      Math.min(31, (b * 31.99) | 0);
    if (lut[k] !== 255) return lut[k];
    let best = 0;
    let bd = 1e9;
    for (let i = 0; i < P.length; i++) {
      const dr = P[i][0] - r;
      const dg = P[i][1] - g;
      const db = P[i][2] - b;
      const d = 0.3 * dr * dr + 0.5 * dg * dg + 0.2 * db * db;
      if (d < bd) {
        bd = d;
        best = i;
      }
    }
    return (lut[k] = best);
  };

  // --- Rolling hills (3 atmospheric depth layers) ---------------------------
  const farHillTop = new Float32Array(W);
  const midHillTop = new Float32Array(W);
  const nearHillTop = new Float32Array(W);

  for (let x = 0; x < W; x++) {
    // Broad sweeping hills rising on left & right with a subtle valley dip center-right
    farHillTop[x] =
      41 -
      6.5 * Math.sin(x * 0.028 + 0.6) -
      3.5 * fbm(x * 0.03, 1.4, 3);
    midHillTop[x] =
      50 -
      5.5 * Math.sin(x * 0.024 + 2.4) -
      4.0 * fbm(x * 0.025 + 5.2, 4.1, 3);
    nearHillTop[x] =
      61 -
      5.0 * Math.cos(x * 0.021 - 0.5) -
      3.2 * fbm(x * 0.022 + 9.7, 7.3, 3);
  }

  // Classify static terrain vs sky
  const mat = new Uint8Array(N);
  const hillDepth = new Float32Array(N);
  const jit = new Float32Array(N);

  for (let r = 0; r < H; r++) {
    for (let x = 0; x < W; x++) {
      const k = r * W + x;
      const y = r + 0.5;
      jit[k] = (hash(x, r + 517) - 0.5) * (r < 42 ? 0.14 : 0.07);

      if (y >= nearHillTop[x]) {
        mat[k] = NEAR_HILL;
        hillDepth[k] = y - nearHillTop[x];
      } else if (y >= midHillTop[x]) {
        mat[k] = MID_HILL;
        hillDepth[k] = y - midHillTop[x];
      } else if (y >= farHillTop[x]) {
        mat[k] = FAR_HILL;
        hillDepth[k] = y - farHillTop[x];
      } else {
        mat[k] = SKY;
      }
    }
  }

  // --- Precompute wrapping storm cloud density profiles ---------------------
  const CW = 400;
  const cloudMap = new Float32Array(CW * (CLOUD_BASE + 8));
  for (let r = 0; r < CLOUD_BASE + 8; r++) {
    const y = r + 0.5;
    for (let u = 0; u < CW; u++) {
      const q = fbm(u * 0.022, y * 0.14, 3, Math.round(CW * 0.022));
      const billow = fbm(u * 0.045 + q * 1.3, y * 0.19 + q * 0.6, 4, Math.round(CW * 0.045));
      const baseCut = smooth(CLOUD_BASE + 3, CLOUD_BASE - 5, y + 3 * (q - 0.5));
      cloudMap[r * CW + u] = smooth(0.32, 0.72, billow) * baseCut;
    }
  }

  // --- Precompute forked lightning bolt distance fields (no logo shape) -----
  const bolts: Array<{ x: number; field: Float32Array }> = [];
  const strikeXs = [138, 62, 164, 96];

  for (let i = 0; i < strikeXs.length; i++) {
    const segs: Array<[number, number, number, number, number]> = [];
    const walk = (x: number, y: number, len: number, lean: number, depth: number) => {
      let cx = x;
      let cy = y;
      for (let s = 0; s < len && cy < 48; s++) {
        const nx = cx + (hash(i * 97 + s, depth * 13 + 41) - 0.5) * 3.0 + lean;
        const ny = cy + 0.85 + hash(i * 31 + s, depth + 42) * 1.1;
        segs.push([cx, cy, nx, ny, depth]);
        if (depth === 0 && hash(i * 7 + s, 43) > 0.8) {
          walk(nx, ny, 3 + hash(s, i) * 5, (hash(s, i + 9) - 0.5) * 2.2, 1);
        }
        cx = nx;
        cy = ny;
      }
    };

    const startX = strikeXs[i];
    walk(startX, 16, 30, (hash(i, 44) - 0.5) * 0.6, 0);

    const field = new Float32Array(N).fill(99);
    for (let r = 12; r < 52; r++) {
      for (let x = 0; x < W; x++) {
        let minD = 99;
        for (const [ax, ay, bx, by, dep] of segs) {
          if (Math.abs(x - ax) > 14 && Math.abs(x - bx) > 14) continue;
          const d = segDist(x + 0.5, r + 0.5, ax, ay, bx, by) + dep * 0.55;
          if (d < minD) minD = d;
        }
        field[r * W + x] = minD;
      }
    }
    bolts.push({ x: startX, field });
  }

  // --- Rain shafts & column speeds -----------------------------------------
  const RW = 256;
  const shafts = new Float32Array(RW);
  for (let u = 0; u < RW; u++) {
    shafts[u] = smooth(0.42, 0.6, fbm(u * 0.08, 0.5, 2, Math.round(RW * 0.08)));
  }
  const colPhase = new Float32Array(W);
  const colSpeed = new Float32Array(W);
  for (let x = 0; x < W; x++) {
    colPhase[x] = hash(x, 77) * 40;
    colSpeed[x] = 20 + hash(x, 78) * 14;
  }

  const PERIOD = 3.2;
  const flashAt = (t: number): FlashEvent | null => {
    const n = Math.floor(t / PERIOD);
    if (n > 0 && hash(n, 50) < 0.2) return null;
    const start = n === 0 ? 0.15 : n * PERIOD + 0.25 + hash(n, 51) * 1.4;
    const l = t - start;
    if (l < 0 || l > 0.85) return null;

    let intensity = 0;
    const strikes = [0, 0.09 + hash(n, 52) * 0.05, 0.28 + hash(n, 53) * 0.16];
    for (let j = 0; j < 3; j++) {
      if (l >= strikes[j]) {
        intensity +=
          Math.exp(-(l - strikes[j]) / (j === 0 ? 0.095 : 0.06)) *
          (j === 0 ? 1 : 0.68 - j * 0.14);
      }
    }

    const bolt = n === 0 || hash(n, 54) > 0.4 ? bolts[n % bolts.length] : null;
    return {
      intensity: Math.min(1.25, intensity),
      cx: bolt ? bolt.x : 50 + hash(n, 55) * 110,
      cy: bolt ? 24 : 14 + hash(n, 56) * 16,
      inside: 0,
      boltField: bolt ? bolt.field : null,
      boltOn: bolt && l < 0.48 ? Math.min(1, intensity * 1.35) : 0,
    };
  };

  const FL = 1.6;
  const flickerAt = (t: number): FlashEvent | null => {
    const n0 = Math.floor(t / FL);
    for (let n = n0; n >= n0 - 1 && n >= 0; n--) {
      const l = t - (n * FL + 0.35 + hash(n, 70) * 0.7);
      if (l < 0 || l > 0.55) continue;
      let intensity = 0;
      const pulses = [0, 0.08 + hash(n, 71) * 0.1, 0.24 + hash(n, 72) * 0.15];
      for (let j = 0; j < 3; j++) {
        if (l >= pulses[j]) {
          intensity +=
            Math.exp(-(l - pulses[j]) / 0.07) * (j === 1 ? 0.7 : j === 2 ? 0.45 : 1);
        }
      }
      return {
        intensity: Math.min(1, intensity) * (0.28 + 0.22 * hash(n, 73)),
        cx: 45 + hash(n, 74) * 115,
        cy: 12 + hash(n, 75) * 18,
        inside: 1,
        boltField: null,
        boltOn: 0,
      };
    }
    return null;
  };

  return (t: number, env?: Env): string => {
    const color = env?.color;
    let f = flashAt(t);
    const fl = flickerAt(t);
    if (fl && (!f || f.intensity < fl.intensity)) {
      f = fl;
    }

    const I = f ? f.intensity : 0;
    const inside = f ? f.inside : 0;
    const cloudDrift = t * 2.2;
    const shaftOff = t * 1.1;

    for (let r = 0; r < H; r++) {
      const y = r + 0.5;
      const fade = smooth(H + 2, H - 10, y);

      for (let x = 0; x < W; x++) {
        const k = r * W + x;
        const m = mat[k];

        let cr = 0.015;
        let cg = 0.035;
        let cb = 0.05;
        let floor = 0.05;

        if (m === SKY) {
          // Moody slate sky -> faint #44ccee horizon glow
          const hzGlow = Math.exp(-Math.max(0, 42 - y) / 10) * 0.24;
          cr += hzGlow * 0.26;
          cg += hzGlow * 0.8;
          cb += hzGlow * 0.94;

          // Drifting storm cloud billows
          let c = 0;
          if (r < CLOUD_BASE + 7) {
            const sx = x + cloudDrift;
            const i0 = ((Math.floor(sx) % CW) + CW) % CW;
            const i1 = (i0 + 1) % CW;
            const fx = sx - Math.floor(sx);
            c = cloudMap[r * CW + i0] * (1 - fx) + cloudMap[r * CW + i1] * fx;

            // Lit cloud tops, moody dark undersides
            const topLight = smooth(CLOUD_BASE - 2, 4, y);
            const cloudShade = 0.14 + 0.34 * topLight;
            cr = mix(cr, cloudShade * 0.55, c);
            cg = mix(cg, cloudShade * 0.9, c);
            cb = mix(cb, cloudShade * 1.05, c);
          }

          // Slanted rain curtains below cloud deck
          if (y > 22) {
            const u = x + (y - 22) * 0.38 - shaftOff;
            const ui = ((Math.floor(u) % RW) + RW) % RW;
            const envRain = shafts[ui] * smooth(22, 28, y) * (1 - c * 0.6);
            if (envRain > 0.02) {
              const col = ((Math.floor(x + (y - 22) * 0.38) % W) + W) % W;
              const fall = (y * 0.45 - t * colSpeed[col] * 0.12 + colPhase[col] + 1000) % 3.6;
              const lit = fall < 1.25 ? 1 : 0;
              cr = mix(cr, 0.06 + 0.12 * lit, envRain * 0.85);
              cg = mix(cg, 0.18 + 0.36 * lit, envRain * 0.85);
              cb = mix(cb, 0.24 + 0.44 * lit, envRain * 0.85);
            }
          }

          // Lightning illumination & forked bolt
          if (f && I > 0.01) {
            const dx = x - f.cx;
            const dy = (y - f.cy) * 1.4;
            const dist = Math.sqrt(dx * dx + dy * dy);
            const cloudGlow = inside
              ? Math.exp(-dist / 16) * c * I * 1.8
              : Math.exp(-dist / 22) * (0.35 + 0.65 * c) * I * 1.2;
            const amb = inside ? 0 : I * 0.12;
            cr += (cloudGlow + amb) * 0.28;
            cg += (cloudGlow + amb) * 0.82;
            cb += (cloudGlow + amb) * 0.96;

            if (f.boltField && f.boltOn > 0) {
              const d = f.boltField[k];
              if (d < 10 && c < 0.72) {
                const core = smooth(1.0, 0.3, d) * f.boltOn;
                const glow = (Math.exp(-d / 2.2) * 0.6 + Math.exp(-d / 7.5) * 0.25) * f.boltOn;
                cr += core + glow * 0.3;
                cg += core + glow * 0.85;
                cb += core + glow;
              }
            }
          }

          floor = 0.05;
        } else {
          // Layered rolling hills with mist & #44ccee rim highlights
          const d = hillDepth[k];
          const isFar = m === FAR_HILL;
          const isMid = m === MID_HILL;
          const rimWidth = isFar ? 1.8 : isMid ? 1.5 : 1.3;
          const rim = Math.exp(-d / rimWidth);

          // Valley mist between far/mid hills and mid/near hills
          const mist = (isFar ? 0.18 : isMid ? 0.11 : 0.04) * Math.exp(-d / 6);
          const flashBoost = f ? I * Math.exp(-Math.abs(x - f.cx) / 48) : 0;
          const rimStrength = rim * (0.16 + 0.72 * flashBoost + (isFar ? 0.08 : 0.04));

          const baseTone = isFar ? 0.09 : isMid ? 0.06 : 0.03;
          cr = baseTone * 0.3 + mist * 0.25 + rimStrength * 0.35;
          cg = baseTone * 0.6 + mist * 0.75 + rimStrength * 0.85;
          cb = baseTone * 0.75 + mist * 0.9 + rimStrength * 0.98;

          // Subtle grass texture in near hills
          if (m === NEAR_HILL && d > 2) {
            const tex = noise(x * 0.28, r * 0.35);
            cr += tex * 0.015;
            cg += tex * 0.055;
            cb += tex * 0.07;
          }

          floor = m === NEAR_HILL ? 0.025 : 0.04;
        }

        const peak = Math.max(cr, cg, cb, 1e-4);
        const level = clamp(floor + (1 - floor) * peak * 0.95 + jit[k]) * fade;
        const step = Math.max(
          0,
          Math.min(3, Math.round(level * 3 + BAYER[(r & 3) * 4 + (x & 3)]))
        );
        out[k] = DOTS[step];

        if (color) {
          const want = step ? Math.min(1, (level + 0.04) / COVER[step]) : 0;
          const s = Math.min(0.16 + 0.84 * want, 0.45 + 0.8 * level) / peak;
          color[k] = nearest(clamp(cr * s), clamp(cg * s), clamp(cb * s));
        }
      }
    }

    const lines: string[] = [];
    for (let r = 0; r < H; r++) {
      lines.push(out.slice(r * W, (r + 1) * W).join(''));
    }
    return lines.join('\n');
  };
}

export const cyanStormPiece: Piece = {
  meta: cyanStormMeta,
  default: createCyanStormFrame,
};
