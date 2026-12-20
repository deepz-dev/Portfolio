import type { Social } from '@/types';

export const githubUsername = 'deepz-dev';
export const githubProfile = `https://github.com/${githubUsername}`;

export const socials: Social[] = [
  {
    id: 'github',
    name: 'GitHub',
    url: githubProfile,
  },
  {
    id: 'linkedin',
    name: 'LinkedIn',
    url: 'https://linkedin.com',
  },
  {
    id: 'instagram',
    name: 'Instagram',
    url: 'https://www.instagram.com/itsdeepz.23_/',
  },
  {
    id: 'email',
    name: 'Email',
    url: 'mailto:hello@example.com',
  },
];
