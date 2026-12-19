import { catalog } from './trackCatalog.ts';

export interface Track {
  id: string;
  title: string;
  artist: keyof typeof catalog;
  tint: string;
}

const regulars = ['Lana Del Rey', 'The Weeknd', 'Harris Jayaraj'] as const;
const guests = ['Anirudh Ravichander', 'Sai Abhyankkar', 'A.R. Rahman', 'Tame Impala'] as const;
const storageKey = 'portfolio:on-repeat:previous';

function shuffled<T>(items: readonly T[]) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function selectTracks(previous: ReadonlySet<string>): Track[] {
  function pick(artist: Track['artist'], slot: number): Track {
    const songs = catalog[artist][slot];
    const fresh = songs.filter(([id]) => !previous.has(id));
    const choices = fresh.length ? fresh : songs;
    const [id, title, tint] = choices[Math.floor(Math.random() * choices.length)];
    return { artist, id, title, tint };
  }

  const lineup = shuffled(guests);
  return shuffled([
    ...regulars.flatMap(artist => catalog[artist].map((_, slot) => pick(artist, slot))),
    ...lineup.slice(0, 3).map(pick),
  ]);
}

// Select once per page load so rerenders and orbit controls keep the same lineup.
function loadTracks() {
  const previous = new Set<string>();
  try {
    const ids: unknown = JSON.parse(sessionStorage.getItem(storageKey) ?? '[]');
    if (Array.isArray(ids)) {
      for (const id of ids) if (typeof id === 'string') previous.add(id);
    }
  } catch {
    // Storage may be blocked or contain invalid data.
  }

  const selection = selectTracks(previous);
  try {
    sessionStorage.setItem(storageKey, JSON.stringify(selection.map(track => track.id)));
  } catch {
    // The shuffle still works without refresh history.
  }
  return selection;
}

export const tracks: readonly Track[] = loadTracks();
