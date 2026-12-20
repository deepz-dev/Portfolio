import { siJavascript, siTypescript, siOpenjdk, siPython, siCplusplus, siReact, siHtml5, siCss, siBootstrap, siFramer, siFigma, siNodedotjs, siExpress, siOpenapiinitiative, siJsonwebtokens, siMongodb, siPostgresql, siSupabase, siGit, siGithub, siPostman, siTailwindcss, siN8n, siClaude, siNpm, siRender, siVercel } from 'simple-icons';
import { antigravityIcon, openaiIcon } from './toolIcons.ts';

export const categories = ['Languages', 'Frontend', 'Backend', 'Databases', 'Tools'] as const;
export const categoryLabels = {
  Languages: 'Foundation', Frontend: 'User Interface', Backend: 'Server & APIs',
  Databases: 'Data & Storage', Tools: 'Dev Workflow',
};
export type Category = typeof categories[number];
export interface Skill {
  id: string;
  name: string;
  category: Category;
  oneLiner: string;
  usedIn?: string[];
  level?: 'Beginner';
  brand: string;
  x: number;
  y: number;
  tier: 'core' | 'support';
  paper: 'plain' | 'ruled-torn' | 'index' | 'graph' | 'kraft' | 'receipt' | 'sticky';
  icon: { path: string; fillRule?: 'evenodd' | 'nonzero' };
}

// Label centers and organized card spacing, expressed as fractions of the board.
export const clusters: Record<Category, { x: number; y: number; columns: number; step: number }> = {
  Languages: { x: .165, y: .058, columns: 2, step: .122 },
  Frontend: { x: .49, y: .058, columns: 3, step: .12 },
  Backend: { x: .82, y: .058, columns: 2, step: .122 },
  Databases: { x: .16, y: .566, columns: 2, step: .114 },
  Tools: { x: .565, y: .566, columns: 5, step: .106 },
};

// Resting pin positions for the freeform layout.
export const skills: Skill[] = [
  { id: 'javascript', name: 'JavaScript', category: 'Languages', x: 0.11, y: 0.135, tier: 'core', paper: 'sticky', icon: siJavascript, brand: '#F7DF1E',
    oneLiner: 'A scripting language for the web and server runtimes.' },
  { id: 'typescript', name: 'TypeScript', category: 'Languages', x: 0.234, y: 0.142, tier: 'support', paper: 'graph', icon: siTypescript, brand: '#3178C6',
    oneLiner: 'A typed language that compiles to JavaScript.' },
  { id: 'java', name: 'Java', category: 'Languages', x: 0.103, y: 0.28, tier: 'support', paper: 'ruled-torn', icon: siOpenjdk, brand: '#ED8B00',
    oneLiner: 'A general-purpose language that runs on the JVM.' },
  { id: 'python', name: 'Python', category: 'Languages', x: 0.226, y: 0.282, tier: 'support', paper: 'index', icon: siPython, brand: '#3776AB',
    oneLiner: 'A general-purpose language used for scripting and applications.' },
  { id: 'cpp', name: 'C++', category: 'Languages', x: 0.164, y: 0.407, tier: 'support', paper: 'kraft', icon: siCplusplus, brand: '#00599C',
    oneLiner: 'A compiled language used for systems and application development.' },
  { id: 'react', name: 'React', category: 'Frontend', x: 0.484, y: 0.263, tier: 'core', paper: 'ruled-torn', icon: siReact, brand: '#61DAFB',
    oneLiner: 'A UI library for building interactive web apps.', usedIn: ['RELAY', 'SK Tailoring', 'Rebel iTech'] },
  { id: 'html', name: 'HTML', category: 'Frontend', x: 0.362, y: 0.159, tier: 'support', paper: 'receipt', icon: siHtml5, brand: '#E34F26',
    oneLiner: 'The markup language that structures web pages.', usedIn: ['SK Tailoring', 'Virdhi Tech Lab'] },
  { id: 'css', name: 'CSS', category: 'Frontend', x: 0.484, y: 0.14, tier: 'support', paper: 'index', icon: siCss, brand: '#1572B6',
    oneLiner: 'A stylesheet language for the presentation of web pages.', usedIn: ['SK Tailoring', 'Virdhi Tech Lab'] },
  { id: 'bootstrap', name: 'Bootstrap', category: 'Frontend', x: 0.596, y: 0.141, tier: 'support', paper: 'plain', icon: siBootstrap, brand: '#7952B3',
    oneLiner: 'A CSS framework with responsive layouts and UI components.' },
  { id: 'motion', name: 'Framer Motion', category: 'Frontend', x: 0.612, y: 0.297, tier: 'support', paper: 'graph', icon: siFramer, brand: '#0055FF',
    oneLiner: 'A React library for animations and gestures.', usedIn: ['RELAY'] },
  { id: 'figma', name: 'Figma', category: 'Frontend', x: 0.371, y: 0.324, tier: 'support', paper: 'sticky', icon: siFigma, brand: '#F24E1E',
    oneLiner: 'A collaborative tool for interface design and prototyping.' },
  { id: 'node', name: 'Node.js', category: 'Backend', x: 0.764, y: 0.155, tier: 'core', paper: 'plain', icon: siNodedotjs, brand: '#5FA04E',
    oneLiner: 'A runtime for executing JavaScript outside a browser.', usedIn: ['RELAY', 'Rebel iTech'] },
  { id: 'express', name: 'Express.js', category: 'Backend', x: 0.887, y: 0.188, tier: 'core', paper: 'graph', icon: siExpress, brand: '#e4e4e4',
    oneLiner: 'A web framework for Node.js applications and APIs.', usedIn: ['RELAY', 'Rebel iTech'] },
  { id: 'rest', name: 'REST APIs', category: 'Backend', x: 0.755, y: 0.331, tier: 'support', paper: 'ruled-torn', icon: siOpenapiinitiative, brand: '#e4e4e4',
    oneLiner: 'HTTP interfaces organized around resources and standard methods.', usedIn: ['Rebel iTech'] },
  { id: 'jwt', name: 'JWT', category: 'Backend', x: 0.879, y: 0.361, tier: 'support', paper: 'index', icon: siJsonwebtokens, brand: '#D63AFF',
    oneLiner: 'A compact format for transmitting claims between parties.', usedIn: ['RELAY'] },
  { id: 'mongodb', name: 'MongoDB', category: 'Databases', x: 0.109, y: 0.663, tier: 'core', paper: 'kraft', icon: siMongodb, brand: '#47A248',
    oneLiner: 'A database that stores records as flexible documents.' },
  { id: 'postgresql', name: 'PostgreSQL', category: 'Databases', x: 0.22, y: 0.647, tier: 'core', paper: 'graph', icon: siPostgresql, brand: '#4169E1',
    oneLiner: 'An open-source relational database with SQL support.' },
  { id: 'supabase', name: 'Supabase', category: 'Databases', x: 0.147, y: 0.806, tier: 'core', paper: 'ruled-torn', icon: siSupabase, brand: '#3ECF8E',
    oneLiner: 'A backend platform built around PostgreSQL.', usedIn: ['RELAY'] },
  { id: 'git', name: 'Git', category: 'Tools', x: 0.351, y: 0.644, tier: 'support', paper: 'index', icon: siGit, brand: '#F05032',
    oneLiner: 'A distributed tool for tracking changes to files.' },
  { id: 'github', name: 'GitHub', category: 'Tools', x: 0.46, y: 0.665, tier: 'support', paper: 'receipt', icon: siGithub, brand: '#e4e4e4',
    oneLiner: 'A platform for hosting Git repositories and collaborating on code.' },
  { id: 'postman', name: 'Postman', category: 'Tools', x: 0.57, y: 0.65, tier: 'support', paper: 'plain', icon: siPostman, brand: '#FF6C37',
    oneLiner: 'A tool for building, sending and testing API requests.' },
  { id: 'tailwind', name: 'Tailwind CSS', category: 'Frontend', x: 0.538, y: 0.412, tier: 'support', paper: 'ruled-torn', icon: siTailwindcss, brand: '#06B6D4',
    oneLiner: 'A utility-first CSS framework for styling interfaces.' },
  { id: 'n8n', name: 'n8n', category: 'Tools', x: 0.355, y: 0.803, tier: 'support', paper: 'index', icon: siN8n, brand: '#EA4B71', level: 'Beginner',
    oneLiner: 'A workflow automation tool for connecting apps and services.' },
  { id: 'npm', name: 'npm', category: 'Tools', x: 0.466, y: 0.823, tier: 'support', paper: 'receipt', icon: siNpm, brand: '#CB3837',
    oneLiner: 'The package manager for the JavaScript ecosystem.' },
  { id: 'vercel', name: 'Vercel', category: 'Tools', x: 0.569, y: 0.8, tier: 'support', paper: 'plain', icon: siVercel, brand: '#ffffff',
    oneLiner: 'A platform for deploying and hosting web apps.', usedIn: ['RELAY', 'SK Tailoring'] },
  { id: 'render', name: 'Render', category: 'Tools', x: 0.675, y: 0.665, tier: 'support', paper: 'kraft', icon: siRender, brand: '#46E3B7',
    oneLiner: 'A cloud platform for hosting web services and databases.' },
  { id: 'claude', name: 'Claude Code', category: 'Tools', x: 0.776, y: 0.636, tier: 'support', paper: 'index', icon: siClaude, brand: '#D97757',
    oneLiner: 'An agentic coding tool that works in the terminal and the editor.' },
  { id: 'codex', name: 'Codex', category: 'Tools', x: 0.768, y: 0.807, tier: 'support', paper: 'plain', icon: openaiIcon, brand: '#171717',
    oneLiner: 'OpenAI\'s coding agent for building and reviewing software.' },
  { id: 'antigravity', name: 'Antigravity', category: 'Tools', x: 0.67, y: 0.825, tier: 'support', paper: 'graph', icon: antigravityIcon, brand: '#4285F4',
    oneLiner: 'An agent-first development environment for building software.' },
];
