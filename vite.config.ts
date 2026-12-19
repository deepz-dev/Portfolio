import path from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { validateSkillGraph } from './src/data/edges.ts';
import { skills } from './src/data/skills.ts';

validateSkillGraph(skills.map(skill => skill.id));

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },
});
