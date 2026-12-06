import { siJavascript, siTypescript, siOpenjdk, siPython, siCplusplus, siReact, siHtml5, siCss, siBootstrap, siFramer, siFigma, siNodedotjs, siExpress, siOpenapiinitiative, siJsonwebtokens, siMongodb, siPostgresql, siSupabase, siGit, siGithub, siPostman, siTailwindcss, siN8n } from 'simple-icons';
import type { SimpleIcon } from 'simple-icons';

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
  icon: SimpleIcon;
}

export const skills: Skill[] = [
  { id: 'javascript', name: 'JavaScript', category: 'Languages', x: 0.085, y: 0.81, tier: 'core', paper: 'sticky', icon: siJavascript, brand: '#F7DF1E',
    oneLiner: 'A scripting language for the web and server runtimes.' },
  { id: 'typescript', name: 'TypeScript', category: 'Languages', x: 0.22, y: 0.83, tier: 'support', paper: 'graph', icon: siTypescript, brand: '#3178C6',
    oneLiner: 'A typed language that compiles to JavaScript.' },
  { id: 'java', name: 'Java', category: 'Languages', x: 0.355, y: 0.81, tier: 'support', paper: 'ruled-torn', icon: siOpenjdk, brand: '#ED8B00',
    oneLiner: 'A general-purpose language that runs on the JVM.' },
  { id: 'python', name: 'Python', category: 'Languages', x: 0.49, y: 0.83, tier: 'support', paper: 'index', icon: siPython, brand: '#3776AB',
    oneLiner: 'A general-purpose language used for scripting and applications.' },
  { id: 'cpp', name: 'C++', category: 'Languages', x: 0.625, y: 0.81, tier: 'support', paper: 'kraft', icon: siCplusplus, brand: '#00599C',
    oneLiner: 'A compiled language used for systems and application development.' },
  { id: 'react', name: 'React', category: 'Frontend', x: 0.155, y: 0.155, tier: 'core', paper: 'ruled-torn', icon: siReact, brand: '#61DAFB',
    oneLiner: 'A UI library for building interactive web apps.', usedIn: ['RELAY', 'SK Tailoring', 'Rebel iTech'] },
  { id: 'html', name: 'HTML', category: 'Frontend', x: 0.07, y: 0.34, tier: 'support', paper: 'receipt', icon: siHtml5, brand: '#E34F26',
    oneLiner: 'The markup language that structures web pages.', usedIn: ['SK Tailoring', 'Virdhi Tech Lab'] },
  { id: 'css', name: 'CSS', category: 'Frontend', x: 0.222, y: 0.35, tier: 'support', paper: 'index', icon: siCss, brand: '#1572B6',
    oneLiner: 'A stylesheet language for the presentation of web pages.', usedIn: ['SK Tailoring', 'Virdhi Tech Lab'] },
  { id: 'bootstrap', name: 'Bootstrap', category: 'Frontend', x: 0.08, y: 0.525, tier: 'support', paper: 'plain', icon: siBootstrap, brand: '#7952B3',
    oneLiner: 'A CSS framework with responsive layouts and UI components.' },
  { id: 'motion', name: 'Framer Motion', category: 'Frontend', x: 0.222, y: 0.53, tier: 'support', paper: 'graph', icon: siFramer, brand: '#0055FF',
    oneLiner: 'A React library for animations and gestures.', usedIn: ['RELAY'] },
  { id: 'figma', name: 'Figma', category: 'Frontend', x: 0.352, y: 0.51, tier: 'support', paper: 'sticky', icon: siFigma, brand: '#F24E1E',
    oneLiner: 'A collaborative tool for interface design and prototyping.' },
  { id: 'node', name: 'Node.js', category: 'Backend', x: 0.46, y: 0.155, tier: 'core', paper: 'plain', icon: siNodedotjs, brand: '#5FA04E',
    oneLiner: 'A runtime for executing JavaScript outside a browser.', usedIn: ['RELAY', 'Rebel iTech'] },
  { id: 'express', name: 'Express.js', category: 'Backend', x: 0.47, y: 0.34, tier: 'core', paper: 'graph', icon: siExpress, brand: '#e4e4e4',
    oneLiner: 'A web framework for Node.js applications and APIs.', usedIn: ['RELAY', 'Rebel iTech'] },
  { id: 'rest', name: 'REST APIs', category: 'Backend', x: 0.462, y: 0.6, tier: 'support', paper: 'ruled-torn', icon: siOpenapiinitiative, brand: '#e4e4e4',
    oneLiner: 'HTTP interfaces organized around resources and standard methods.', usedIn: ['Rebel iTech'] },
  { id: 'jwt', name: 'JWT', category: 'Backend', x: 0.568, y: 0.516, tier: 'support', paper: 'index', icon: siJsonwebtokens, brand: '#D63AFF',
    oneLiner: 'A compact format for transmitting claims between parties.', usedIn: ['RELAY'] },
  { id: 'mongodb', name: 'MongoDB', category: 'Databases', x: 0.695, y: 0.155, tier: 'core', paper: 'kraft', icon: siMongodb, brand: '#47A248',
    oneLiner: 'A database that stores records as flexible documents.', usedIn: ['RELAY'] },
  { id: 'postgresql', name: 'PostgreSQL', category: 'Databases', x: 0.708, y: 0.345, tier: 'core', paper: 'graph', icon: siPostgresql, brand: '#4169E1',
    oneLiner: 'An open-source relational database with SQL support.' },
  { id: 'supabase', name: 'Supabase', category: 'Databases', x: 0.708, y: 0.535, tier: 'core', paper: 'ruled-torn', icon: siSupabase, brand: '#3ECF8E',
    oneLiner: 'A backend platform built around PostgreSQL.' },
  { id: 'git', name: 'Git', category: 'Tools', x: 0.825, y: 0.152, tier: 'support', paper: 'index', icon: siGit, brand: '#F05032',
    oneLiner: 'A distributed tool for tracking changes to files.' },
  { id: 'github', name: 'GitHub', category: 'Tools', x: 0.931, y: 0.16, tier: 'support', paper: 'receipt', icon: siGithub, brand: '#e4e4e4',
    oneLiner: 'A platform for hosting Git repositories and collaborating on code.' },
  { id: 'postman', name: 'Postman', category: 'Tools', x: 0.883, y: 0.342, tier: 'support', paper: 'plain', icon: siPostman, brand: '#FF6C37',
    oneLiner: 'A tool for building, sending and testing API requests.' },
  { id: 'tailwind', name: 'Tailwind CSS', category: 'Frontend', x: 0.347, y: 0.325, tier: 'support', paper: 'ruled-torn', icon: siTailwindcss, brand: '#06B6D4',
    oneLiner: 'A utility-first CSS framework for styling interfaces.' },
  { id: 'n8n', name: 'n8n', category: 'Tools', x: 0.753, y: 0.805, tier: 'support', paper: 'index', icon: siN8n, brand: '#EA4B71', level: 'Beginner',
    oneLiner: 'A workflow automation tool for connecting apps and services.' },
  // Optional additions: Docker (#2496ED), Redis (#DC382D), MySQL (#4479A1).
];
