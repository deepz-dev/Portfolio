export interface Project {
  slug: string;
  name: string;
  year: number;
  status: 'active' | 'shipped' | 'building';
  oneLiner: string;
  origin?: string;
  credits?: { name: string; url: string }[];
  links: { github?: string; live?: string; demo?: string };
  demo?: string;
  tags: string[];
  problem: string;
  approach: { lead: string; text: string }[];
  architecture: { label: string; value: string }[];
  highlights: string[];
  learned?: string;
  improving?: string[];
  cover: string;
}

const credits = [{ name: 'Srikresh TR', url: 'https://www.linkedin.com/in/srikresh11/' }];

export const projects: readonly Project[] = [
  {
    slug: 'relay',
    name: 'RELAY',
    year: 2026,
    status: 'active',
    oneLiner: 'Support ticketing platform where teams raise, assign and resolve issues.',
    origin: 'Started as a casual conversation on a call. Six weeks later, a working product.',
    credits,
    // TODO: Add a recruiter demo link if available.
    links: { github: 'https://github.com/Devster11/RELAY', live: 'https://relay-tms.vercel.app/' },
    tags: ['React', 'Node.js', 'Express', 'Supabase', 'Tailwind CSS', 'Framer Motion', 'Recharts', 'JWT'],
    problem: 'A support ticketing system for teams: someone raises a ticket, the right person picks it up, and it gets resolved. It was our first real full-stack product.',
    approach: [
      { lead: 'Role-based views', text: 'Different roles see different things, using JWT auth and role-based access control.' },
      { lead: 'Invite onboarding', text: 'Teammates join through invites and land in the right place automatically.' },
      { lead: 'Organisation isolation', text: 'The API checks authentication and organisation membership before granting access.' },
      { lead: 'Dashboard analytics', text: 'Charts show ticket trends and queue health.' },
    ],
    architecture: [
      { label: 'Frontend', value: 'React 19 · Vite · React Router · Tailwind CSS · Framer Motion · Recharts' },
      { label: 'Backend', value: 'Node.js · Express · JWT · Supabase JS SDK' },
      { label: 'Data', value: 'Supabase · PostgreSQL' },
      { label: 'Deploy', value: 'Frontend on Vercel' },
    ],
    highlights: [
      'Idea to working product in about six weeks',
      'Built by two students, end to end',
      'Roles, invites and organisation isolation',
      'Dark-mode-first, responsive UI',
    ],
    learned: 'Roles, tenancy and invites are where a simple idea gets hard. And when the database stops listening, you learn to debug from the data layer up.',
    cover: 'projects/relay/cover.webp',
  },
  {
    slug: 'sk-tailoring',
    name: 'SK Tailoring',
    year: 2026,
    status: 'shipped',
    oneLiner: 'A website for a bespoke blouse atelier: luxury, not loud.',
    origin: 'Not a practice project. An actual client with actual expectations.',
    credits,
    links: { github: 'https://github.com/Devster11/SK-TAILORING', live: 'https://sktailoring.vercel.app/' },
    tags: ['React', 'Tailwind CSS', 'Responsive Design'],
    problem: 'The client wanted a site that feels luxurious and personal, one that reflects the craft behind every blouse.',
    approach: [
      { lead: 'Hero', text: 'An elegant layout, warm colour palette and one clear call to action.' },
      { lead: 'Circular gallery', text: 'A rotating OGL gallery that loads images from the project’s asset folder.' },
      { lead: 'Filterable designs', text: 'Five categories: Bridal, Festive, Minimal, Contemporary and Custom Made.' },
      { lead: 'Story page', text: 'Written to read personal and human.' },
    ],
    architecture: [
      { label: 'Frontend', value: 'React · Tailwind CSS · OGL' },
      { label: 'Layout', value: 'Fully responsive' },
      { label: 'Deploy', value: 'Vercel' },
    ],
    highlights: [
      'My first real client project',
      'Five-category design portfolio',
      'Circular gallery with automatic image loading',
      'Fully responsive',
    ],
    learned: 'With a real client, every decision feels different. The hard part was understanding what they want a visitor to feel.',
    cover: 'projects/sk-tailoring/cover.webp',
  },
  {
    slug: 'devquest',
    name: 'DevQuest',
    year: 2026,
    status: 'building',
    oneLiner: 'Turn public GitHub activity into a shareable RPG character card.',
    links: { github: 'https://github.com/deepz-dev/DevQuest', live: 'https://deepz-dev.github.io/DevQuest/' },
    tags: ['JavaScript', 'GitHub REST API', 'SVG', 'html2canvas'],
    problem: 'GitHub shows activity across events and repositories. DevQuest turns that activity into a single character card.',
    approach: [
      { lead: 'XP and levels', text: 'A browser-side engine converts public GitHub activity into XP and levels.' },
      { lead: 'Character classes', text: 'The language mix in public repositories determines the class.' },
      { lead: 'Procedural avatars', text: 'A deterministic hash generates an SVG avatar.' },
    ],
    architecture: [
      { label: 'Frontend', value: 'HTML · CSS · Vanilla JavaScript' },
      { label: 'Data', value: 'GitHub REST API' },
      { label: 'Rendering', value: 'Procedural SVG · html2canvas for PNG export' },
    ],
    highlights: ['Runs in the browser without a build step', 'Export the character card as a PNG', 'Share a character via a username URL'],
    improving: ['Extend the session cache across visits', 'Add a light and dark theme switch', 'Visualise GitHub badges as an inventory'],
    cover: '', // Add projects/devquest/cover.webp when artwork is available.
  },
];
