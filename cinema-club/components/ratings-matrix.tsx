import Link from 'next/link'
import MoviePoster from './movie-poster';
import type { Member, MatrixEntry, MatrixRating, RatingsMatrix as Matrix } from '@/lib/dal-types';


export default function RatingsMatrix({ matrix, members }: { matrix: Matrix, members: Member[] }) {
  const rows = [];
  for (const [key, pick] of matrix.entries()) {
    rows.push(<MatrixRow key={key} pick={pick} members={members} />);
  }

  return (
    <ul>
      <MatrixHeader members={members} />  
      {rows}
    </ul>

  );
}

function MatrixHeader({ members }: { members: Member[] }) {
  return (
    <div
      className="grid gap-3 border-b border-hairline pb-2 font-mono text-[10px] uppercase tracking-[.12em] text-faint"
      style={{ gridTemplateColumns: `1fr repeat(${members.length}, 90px)` }}
    >
      <div>Film</div>
      {members.map((m) => (
        <div key={m.id} className="text-center">{m.name}</div>
      ))}
    </div>
  );
}

function MatrixRow({ pick, members }: { pick: MatrixEntry, members: Member[] }) {
  
  return (
    
    <li>
      <Link href={`/ratings/${pick.id}`} 
      className="grid items-center gap-3 border-b border-hairline py-3 hover:bg-surface"
      style={{ gridTemplateColumns: `1fr repeat(${members.length}, 90px)` }}>
        
        <div className="flex items-center gap-3">
          <MoviePoster
            posterPath={pick.posterPath}
            title={pick.title}
            pending={!pick.title}
            size="w92"
            className="w-10 rounded-[2px]"
          />
          <div className="min-w-0">
            <div className="font-bold text-bone">
              {pick.title} <span className="font-normal text-muted">({pick.year})</span>
            </div>
            <div className="mt-1 text-sm text-bone-dim">Directed by: {pick.director}</div>
            <div className="mt-1 text-sm text-bone-dim">Chosen by: <span className="text-accent">{pick.chosenBy}</span></div>
          </div>
        </div>
        

        {members.map((m) => {
          const rating = pick.ratings.find((r: MatrixRating) => r.ratedBy === m.name);
          return (
            <div key={m.id} className="text-center font-mono text-sm text-bone-dim">
              {rating ? rating.score : '—'}
            </div>
          );
        })}
      </Link>
    </li>
  );
}