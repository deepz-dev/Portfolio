import darkPfp from '@/assets/DARKPFP.png';
import lightPfp from '@/assets/LIGHTPFP.jpeg';
import refWebp from '@/assets/ref.webp';
import type { HeroContent } from '@/types';

export const heroContent: HeroContent = {
  eyebrow: 'AVAILABLE FOR OPPORTUNITIES',
  name: 'Pradeep',
  role: 'Full Stack Developer',
  tagline:
    'Crafting fast, resilient web applications with clean architecture, thoughtful motion, and end-to-end engineering.',
  microcopy: 'CHENNAI, INDIA - OPEN TO WORK',
  highlights: ['TypeScript', 'React 18', 'Node.js', 'Motion & Systems'],
  bannerSrc: refWebp,
  bannerAlt: 'Theme-reactive animated ASCII banner',
  darkPhotoSrc: darkPfp,
  lightPhotoSrc: lightPfp,
  photoAlt: 'Portrait of Pradeep',
  primaryCta: {
    label: 'View my work',
    href: '#projects',
  },
  secondaryCta: {
    label: 'Download resume',
    href: '/resume.pdf',
    download: true,
  },
  tertiaryCta: {
    label: "Let's build",
    href: '#contact',
  },
};
