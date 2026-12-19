import { useMemo } from 'react';

export function usePaperTexture() {
  return useMemo(() => {
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="180" height="180"><filter id="noise"><feTurbulence type="fractalNoise" baseFrequency=".78" numOctaves="3" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter><rect width="100%" height="100%" filter="url(#noise)"/></svg>';
    return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
  }, []);
}
