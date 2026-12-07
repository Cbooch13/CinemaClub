import Image from 'next/image';
import { posterUrl, type PosterSize } from '@/lib/tmdb-poster';

const PLACEHOLDER = {
  backgroundColor: 'var(--color-surface)',
  backgroundImage:
    'repeating-linear-gradient(115deg, var(--color-surface-raised) 0px, var(--color-surface-raised) 8px, var(--color-surface) 8px, var(--color-surface) 16px)',
};

export default function MoviePoster({
  posterPath,
  title,
  size = 'w342',
  className = '',
  pending = false,
  label,
}: {
  posterPath: string | null;
  title: string | null;
  size?: PosterSize;
  className?: string; // width + rounding from the caller
  pending?: boolean;  // no film chosen yet
  label?: string;     // text shown inside the striped placeholder
}) {
  const base = `relative aspect-[2/3] shrink-0 overflow-hidden ${className}`;

  if (pending) {
    return <div className={`${base} border border-dashed border-hairline-warn`} />;
  }

  const src = posterUrl(posterPath, size);
  if (!src) {
    return (
      <div
        className={`${base} flex items-center justify-center border border-hairline p-3 text-center font-mono text-[11px] text-faint`}
        style={PLACEHOLDER}
      >
        {label}
      </div>
    );
  }

  return (
    <div className={`${base} border border-hairline`}>
      <Image src={src} alt={title ? `${title} poster` : 'Poster'} fill unoptimized className="object-cover" />
    </div>
  );
}