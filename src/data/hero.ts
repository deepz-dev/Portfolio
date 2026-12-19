import photoSrc from '@/assets/images/COLOR PFP.png';
import type { HeroContent } from '@/types';

export const heroContent: HeroContent = {
  wordmark: 'PRADEEP (c)2026',
  timezone: 'Asia/Kolkata',
  timezoneLabel: 'IST',
  name: 'PRADEEP',
  role: 'Full stack developer',
  headline: 'I build with',
  headlineFocus: 'TypeScript and Go.',
  tagline: 'I enjoy figuring out how things work and turning ideas into reliable applications.',
  stack: 'React / Node / Express / Supabase / TypeScript',
  primaryCta: { label: 'View work', href: '#projects' },
  secondaryCta: { label: 'Resume', href: '/resume.pdf' },
  tertiaryCta: { label: "Let's build →", href: '#contact' },
  photoSrc, photoAlt: 'Portrait of Pradeep',
  location: '(Chennai, IN)',
};
