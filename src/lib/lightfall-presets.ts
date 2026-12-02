import type { LightfallProps } from '@/components/ui/Lightfall';
import type { Theme } from '@/hooks/useTheme';

const dark: LightfallProps = {
  colors: ['#ffffff'], backgroundColor: '#8a8a8a', backgroundGlow: 0,
  speed: 0.2, streakCount: 6, streakWidth: 0.6, streakLength: 2.5, density: 1.2,
  twinkle: 0.15, glow: 0.7, headGlow: 0.15, bloom: 0.1, depth: 0.8, zoom: 2.2,
  opacity: 0.55, mouseInteraction: true, mouseStrength: 0.35, mouseRadius: 0.45,
  lens: 0.5, holdToWarp: true, intro: true, fade: 0.5, lightMode: false, dpr: 1.5,
};

export const lightfallPresets: Record<Theme, LightfallProps> = {
  dark,
  light: { ...dark, lightMode: true, colors: ['#2b2b2b'], opacity: 0.4, bloom: 0, headGlow: 0 },
};
