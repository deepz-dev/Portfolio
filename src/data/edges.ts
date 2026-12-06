export interface Edge {
  from: string;
  to: string;
  type: 'core' | 'support' | 'related';
}

export const edges: Edge[] = [
  { from: 'react', to: 'node', type: 'core' },
  { from: 'node', to: 'express', type: 'core' },
  { from: 'express', to: 'mongodb', type: 'core' },
  { from: 'javascript', to: 'react', type: 'core' },
  { from: 'react', to: 'typescript', type: 'support' },
  { from: 'react', to: 'html', type: 'support' },
  { from: 'react', to: 'css', type: 'support' },
  { from: 'express', to: 'rest', type: 'support' },
  { from: 'express', to: 'jwt', type: 'support' },
  { from: 'express', to: 'supabase', type: 'support' },
  { from: 'supabase', to: 'postgresql', type: 'support' },
  { from: 'node', to: 'javascript', type: 'support' },
  { from: 'git', to: 'github', type: 'support' },
  { from: 'postman', to: 'rest', type: 'support' },
  { from: 'bootstrap', to: 'css', type: 'support' },
  { from: 'motion', to: 'react', type: 'support' },
  { from: 'figma', to: 'react', type: 'related' },
  { from: 'java', to: 'cpp', type: 'related' },
  { from: 'tailwind', to: 'css', type: 'related' },
  { from: 'n8n', to: 'rest', type: 'related' },
];

export function linksFor(id: string) {
  return edges.flatMap(edge => edge.from === id ? [edge.to] : edge.to === id ? [edge.from] : []);
}

export function highlightedChain(id: string) {
  const chain = new Set([id, ...linksFor(id)]);
  const pending = [...chain];
  while (pending.length) {
    const current = pending.pop();
    for (const edge of edges) {
      if (edge.type !== 'core') continue;
      const next = edge.from === current ? edge.to : edge.to === current ? edge.from : undefined;
      if (next && !chain.has(next)) {
        chain.add(next);
        pending.push(next);
      }
    }
  }
  return chain;
}
