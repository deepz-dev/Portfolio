export interface Edge {
  from: string;
  to: string;
  type: 'core' | 'support' | 'related';
}

export const edges: Edge[] = [
  { from: 'javascript', to: 'react', type: 'core' },
  { from: 'react', to: 'rest', type: 'core' },
  { from: 'rest', to: 'express', type: 'core' },
  { from: 'node', to: 'express', type: 'core' },
  { from: 'express', to: 'supabase', type: 'core' },
  { from: 'typescript', to: 'react', type: 'support' },
  { from: 'typescript', to: 'javascript', type: 'support' },
  { from: 'react', to: 'html', type: 'support' },
  { from: 'react', to: 'css', type: 'support' },
  { from: 'css', to: 'html', type: 'support' },
  { from: 'bootstrap', to: 'css', type: 'support' },
  { from: 'motion', to: 'react', type: 'support' },
  { from: 'javascript', to: 'node', type: 'support' },
  { from: 'express', to: 'jwt', type: 'support' },
  { from: 'express', to: 'mongodb', type: 'support' },
  { from: 'supabase', to: 'postgresql', type: 'support' },
  { from: 'postman', to: 'rest', type: 'support' },
  { from: 'git', to: 'github', type: 'support' },
  { from: 'github', to: 'vercel', type: 'support' },
  { from: 'vercel', to: 'react', type: 'support' },
  { from: 'npm', to: 'node', type: 'support' },
  { from: 'claude', to: 'git', type: 'support' },
  { from: 'codex', to: 'github', type: 'support' },
  { from: 'antigravity', to: 'github', type: 'support' },
  { from: 'tailwind', to: 'css', type: 'support' },
  { from: 'figma', to: 'react', type: 'related' },
  { from: 'javascript', to: 'python', type: 'related' },
  { from: 'python', to: 'java', type: 'related' },
  { from: 'java', to: 'cpp', type: 'related' },
  { from: 'render', to: 'express', type: 'related' },
  { from: 'claude', to: 'codex', type: 'related' },
  { from: 'codex', to: 'antigravity', type: 'related' },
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

export function validateSkillGraph(ids: string[]) {
  const remaining = new Set(ids);
  for (const { from, to } of edges) {
    if (!remaining.has(from) || !remaining.has(to)) throw new Error(`Unknown skill in ${from}–${to}`);
  }
  const pending = ids.slice(0, 1);
  while (pending.length) {
    const id = pending.pop()!;
    if (!remaining.delete(id)) continue;
    const neighbours = linksFor(id);
    if (!neighbours.length) throw new Error(`Isolated skill: ${id}`);
    pending.push(...neighbours);
  }
  if (remaining.size) throw new Error(`Disconnected skills: ${[...remaining].join(', ')}`);
}
