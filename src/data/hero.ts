import photoSrc from '@/assets/pfp-cutout.png';
import type { HeroContent } from '@/types';

export const heroContent: HeroContent = {
  wordmark: 'PRADEEP (c)2026',
  nav: [{ label: 'Work', href: '#projects' }, { label: 'Contact', href: '#contact' }],
  timezone: 'Asia/Kolkata',
  timezoneLabel: 'IST',
  eyebrow: 'Available for work / SDE trainee (full stack)',
  name: 'PRADEEP',
  role: 'Full stack developer',
  headline: 'I build web products end to end, from database to pixels.',
  tagline: 'I work across the stack to make everyday tools fast, clear, and easy to use.',
  stack: 'React / Node / Express / Supabase / TypeScript',
  primaryCta: { label: 'View work', href: '#projects' },
  secondaryCta: { label: 'Resume', href: '/resume.pdf' },
  tertiaryCta: { label: "Let's build →", href: '#contact' },
  photoSrc, photoAlt: 'Portrait of Pradeep',
  location: '(Chennai, IN)',
};

export const cardLabels = { flip: 'Tap to flip', find: 'Find me', back: 'Flip back' };
