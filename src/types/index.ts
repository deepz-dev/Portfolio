export interface Project {
  id: string;
  title: string;
  description: string;
  longDescription?: string;
  tags: string[];
  imageUrl?: string;
  liveUrl?: string;
  repoUrl?: string;
  featured?: boolean;
}

export interface Skill {
  id: string;
  name: string;
  category: string;
  icon?: string;
}

export interface Experience {
  id: string;
  role: string;
  company: string;
  location?: string;
  startDate: string;
  endDate: string | null;
  highlights: string[];
}

export interface Education {
  id: string;
  institution: string;
  degree: string;
  field: string;
  startDate: string;
  endDate: string;
  description?: string;
}

export interface Social {
  id: string;
  name: string;
  url: string;
  icon?: 'github' | 'linkedin' | 'mail';
}

export interface HeroCta {
  label: string;
  href: string;
  download?: boolean;
}

export interface HeroContent {
  eyebrow: string;
  name: string;
  role: string;
  tagline: string;
  wordmark: string;
  timezone: string;
  timezoneLabel: string;
  headline: string;
  stack: string;
  location: string;
  nav: HeroCta[];
  photoSrc: string;
  photoAlt: string;
  primaryCta: HeroCta;
  secondaryCta: HeroCta;
  tertiaryCta: HeroCta;
}

