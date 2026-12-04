import type { Social } from '@/types';

export const githubUsername = 'deepz-dev';
export const githubProfile = `https://github.com/${githubUsername}`;

export const socials: Social[] = [
  {
    id: 'github',
    name: 'GitHub',
    url: githubProfile,
    icon: 'github',
  },
  {
    id: 'linkedin',
    name: 'LinkedIn',
    url: 'https://linkedin.com',
    icon: 'linkedin',
  },
  {
    id: 'email',
    name: 'Email',
    url: 'mailto:hello@example.com',
    icon: 'mail',
  },
];
