import { memo } from 'react';
import { useTheme } from '@/hooks/useTheme';

// Stable positions across theme switches and rerenders.
function noise(seed: number) {
  const value = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return value - Math.floor(value);
}

const stars = Array.from({ length: 3 }, (_, group) => (
  <g key={group} className="repeat-stars" style={{ animationDelay: `-${group * 2.3}s` }}>
    {Array.from({ length: 32 }, (_, i) => {
      const seed = group * 100 + i * 3;
      const x = noise(seed) * 100;
      const y = noise(seed + 1) * 100;
      if (Math.hypot(x - 80, (y - 25) / 3) < 6) return null;
      return (
        <circle key={i} cx={`${x}%`} cy={`${y}%`} r={0.45 + noise(seed + 2) ** 3 * 1.05}
          opacity={1 - y * .006} />
      );
    })}
  </g>
));

// Combine blades into tufts so only a few paths move, each anchored at its roots.
const meadow = Array.from({ length: 16 }, (_, patch) => {
  const blades = Array.from({ length: 42 }, (_, i) => {
    const seed = patch * 200 + i * 4;
    const x = Math.round(patch * 75 + noise(seed) * 94 - 10);
    const height = Math.round(10 + noise(seed + 1) ** 2 * (31 + 19 * noise(patch)));
    const bend = Math.round((noise(seed + 2) - .38) * height * .7);
    const width = 1 + Math.round(noise(seed + 3) * 2);
    return `M${x} 64 q0 -${height * .7} ${bend} -${height} Q${x + width} ${64 - height * .6} ${x + width} 64Z`;
  });
  return (
    <path key={patch} className="repeat-grass" d={blades.join('')}
      style={{ animationDelay: `${patch * .21 - 5}s` }} />
  );
});

export const RepeatLandscape = memo(function RepeatLandscape({ paused }: { paused: boolean }) {
  const { theme } = useTheme();
  const day = theme === 'light';
  const src = `${import.meta.env.BASE_URL}portrait/${day ? 'sky-day' : 'sky'}.webp`;

  return (
    <div className="repeat-sky" aria-hidden="true" data-paused={paused}>
      {['repeat-horizon', 'repeat-clouds'].map(layer => (
        <img key={layer + theme} className={layer} src={src} alt="" width={1672} height={941}
          loading="lazy" decoding="async" />
      ))}
      {!day && <svg className="repeat-night" width="100%" height="56%" fill="#fff4db">{stars}</svg>}
      <span className={day ? 'repeat-sun' : 'repeat-moon'} />
      <svg className="repeat-meadow" viewBox="0 0 1200 64" preserveAspectRatio="xMidYMax slice">
        {meadow}
      </svg>
    </div>
  );
});
