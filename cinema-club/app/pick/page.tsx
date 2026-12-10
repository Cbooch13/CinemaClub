import Link from 'next/link';
import { requireSession, getMyPick } from '@/lib/dal';
import { searchMovies, getMovie } from '@/lib/tmdb';
import { createPick, updateWatchDate } from './actions';
import MoviePoster from '@/components/movie-poster';

export const dynamic = 'force-dynamic';

const LABEL = 'font-mono text-[10px] uppercase tracking-[.12em] text-muted';
const INPUT = 'rounded-[3px] border border-border bg-surface px-3.5 py-3 text-[14px] text-bone';
const PRIMARY =
  'rounded-[3px] bg-accent px-[18px] py-3 text-[11px] font-extrabold uppercase tracking-[.16em] text-accent-ink transition-colors hover:bg-accent-hover';

type SP = { q?: string; tmdb?: string; error?: string; saved?: string };

export default async function PickPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const myPick = await getMyPick();

  return (
    <main className="mx-auto w-full max-w-[1180px] px-6 pt-7 pb-20">
      {myPick?.title ? (
        <YourPick pick={myPick} />
      ) : sp.tmdb ? (
        <Confirm tmdbId={Number(sp.tmdb)} />
      ) : (
        <Search q={sp.q} />
      )}
    </main>
  );
}

// ─── Search + results ─────────────────────────────────────────────

async function Search({ q }: { q?: string }) {
  const results = q ? await searchMovies(q) : [];

  return (
    <>
      <h1 className="mb-6 text-[36px] font-extrabold leading-none tracking-[-.02em] text-bone">
        Submit your pick
      </h1>

      <form method="get" className="flex max-w-[640px] gap-2.5">
        <input name="q" defaultValue={q} placeholder="Search films…" className={`${INPUT} flex-1`} />
        <button className={PRIMARY}>Search</button>
      </form>

    
      {q && results.length === 0 && (
        <p className="mt-6 text-[13px] text-faint">No matches for “{q}”.</p>
      )}

      {results.length > 0 && (
        <>
          <ul className="mt-6 max-w-[640px]">
            {results.map((m) => (
              <li key={m.tmdbId}>
                <Link
                  href={`/pick?tmdb=${m.tmdbId}`}
                  className="flex items-center gap-4 border-b border-hairline-soft px-2 py-3 hover:bg-surface"
                >
                  <MoviePoster posterPath={m.posterPath} title={m.title} size="w92" className="w-10 rounded-[2px]" />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[15px] font-bold text-bone">{m.title}</div>
                    <div className={LABEL}>{m.year ?? 'Year unknown'}</div>
                  </div>
                  <span className={LABEL}>Select →</span>
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-[12px] text-faint">Not here? Add the year, like “heat 1995”.</p>
        </>
      )}
    </>
  );
}

// ─── Confirm (the only guard against picking the wrong film) ──────

async function Confirm({ tmdbId }: { tmdbId: number }) {
  const movie = Number.isInteger(tmdbId) ? await getMovie(tmdbId) : null;
  if (!movie) return <Search />;

  return (
    <>
      <Link href="/pick" className={`${LABEL} hover:text-accent`}>← Search a different film</Link>

      <div className="mt-6 flex flex-wrap gap-8">
        <MoviePoster posterPath={movie.posterPath} title={movie.title} size="w342" className="w-[200px] rounded-[3px]" />

        <form action={createPick} className="min-w-[260px] flex-1">
          <input type="hidden" name="tmdbId" value={movie.tmdbId} />

          <h1 className="text-[40px] font-extrabold leading-none tracking-[-.02em] text-bone">{movie.title}</h1>
          <div className="mt-2.5 text-[15px] text-score-mid">
            {[movie.year, movie.director && `dir. ${movie.director}`].filter(Boolean).join(' · ')}
          </div>

          <label className="mt-8 grid max-w-[220px] gap-1.5">
            <span className={LABEL}>Watch date — optional</span>
            <input type="date" name="heldOn" className={INPUT} />
          </label>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <button className={PRIMARY}>Lock it in</button>
            <span className={LABEL}>The film can't be changed after this</span>
          </div>
        </form>
      </div>
    </>
  );
}

// ─── Your pick (date editable until the first rating) ─────────────

type MyPick = NonNullable<Awaited<ReturnType<typeof getMyPick>>>;

function YourPick({ pick }: { pick: MyPick }) {
  return (
    <div className="flex flex-wrap gap-8">
      <MoviePoster posterPath={pick.posterPath} title={pick.title} size="w342" className="w-[200px] rounded-[3px]" />

      <div className="min-w-[260px] flex-1">
        <div className="font-mono text-[11px] uppercase tracking-[.14em] text-accent">
          Your pick · Round {String(pick.roundNumber).padStart(2, '0')}
        </div>
        <h1 className="mt-2 text-[40px] font-extrabold leading-none tracking-[-.02em] text-bone">{pick.title}</h1>
        <div className="mt-2.5 text-[15px] text-score-mid">
          {[pick.year, pick.director && `dir. ${pick.director}`].filter(Boolean).join(' · ')}
        </div>

        <form action={updateWatchDate} className="mt-8 flex flex-wrap items-end gap-2.5">
        <input type="hidden" name="pickId" value={pick.id} />
        <label className="grid gap-1.5">
            <span className={LABEL}>Watch date</span>
            <input type="date" name="heldOn" defaultValue={pick.heldOn ?? ''} className={INPUT} />
        </label>
        <button className={PRIMARY}>Save date</button>
        </form>

        <Link href="/" className={`mt-8 inline-block ${LABEL} hover:text-accent`}>← Back to the board</Link>
      </div>
    </div>
  );
}