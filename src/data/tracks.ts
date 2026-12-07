export interface Track {
  id: string;
  title: string;
  artist: string;
  cover?: string;
  tint: string;
}

export const tracks: readonly Track[] = [
  // TODO: replace with my tracks
  { id: 'weird', title: "It's Weird and It's Wonderful", artist: 'Glass Animals', tint: '#d99a1a' },
  // TODO: replace with my tracks
  { id: 'igor', title: 'IGOR', artist: 'Tyler, The Creator', tint: '#8c1c24' },
  // TODO: replace with my tracks
  { id: 'currents', title: 'Currents', artist: 'Tame Impala', tint: '#4b2a3f' },
  // TODO: replace with my tracks
  { id: 'blond', title: 'Blond', artist: 'Frank Ocean', tint: '#8c1c24' },
  // TODO: replace with my tracks
  { id: 'apocalypse', title: 'Apocalypse', artist: 'Cigarettes After Sex', tint: '#3a3a3e' },
  // TODO: replace with my tracks
  { id: 'adults', title: 'The Adults Are Talking', artist: 'The Strokes', tint: '#3b2c28' },
  // TODO: replace with my tracks
  { id: 'orange', title: 'Channel ORANGE', artist: 'Frank Ocean', tint: '#e07a10' },
  // TODO: replace with my tracks
  { id: 'dimension', title: 'Dimension', artist: 'Khai Dreams', tint: '#5b5f66' },
  // TODO: replace with my tracks
  { id: 'enjoyee', title: 'enjoyee', artist: 'Porter Robinson', tint: '#1e2228' },
  // TODO: replace with my tracks
  { id: 'nights', title: 'Nights', artist: 'Frank Ocean', tint: '#455d68' },
  // TODO: replace with my tracks
  { id: 'eventually', title: 'Eventually', artist: 'Tame Impala', tint: '#6b4858' },
  // TODO: replace with my tracks
  { id: 'ode', title: 'Ode to the Mets', artist: 'The Strokes', tint: '#77684b' },
];
