import type { LightfallProps } from '@/components/ui/Lightfall';

const dark: LightfallProps = {
  colors: ['#ffffff'], backgroundColor: '#8a8a8a', backgroundGlow: 0,
  speed: .25, streakCount: 3, streakWidth: .8, streakLength: 1, density: .6,
  twinkle: .2, glow: .8, headGlow: .25, bloom: .15, depth: .7, zoom: 3,
  opacity: .85, mouseInteraction: true, mouseStrength: .35, mouseRadius: .45,
  lens: .6, holdToWarp: true, intro: true, fade: .35, lightMode: false, dpr: 1.5,
};
export const lightfallPresets = {
  dark,
  light: { ...dark, lightMode: true, colors: ['#2b2b2b'], opacity: .55, bloom: 0, headGlow: 0 },
};
