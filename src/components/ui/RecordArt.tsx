import type { Track } from '@/data/tracks';

export function RecordArt({ id }: Pick<Track, 'id'>) {
  return (
    <img
      className="repeat-print"
      src={`${import.meta.env.BASE_URL}record-art/${id}.webp`}
      width={240}
      height={240}
      alt=""
      loading="lazy"
      decoding="async"
      draggable={false}
    />
  );
}
