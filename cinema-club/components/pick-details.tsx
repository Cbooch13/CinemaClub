import Link from 'next/link';
import { describeHeldOn, formatScore, scoreClass } from '@/lib/format';
import ReviewGrid from './review-grid';
import MoviePoster from './movie-poster';
import RatingForm from './rating-form';
import type { PickDetails as PickDetailsData, MemberRating } from '@/lib/dal-types';

//Details screen for an individual pick
export default function PickDetails({ pick, canEdit = false, userId } : 
  { pick: PickDetailsData; canEdit?: boolean; userId?: string }) {

  const title = pick.title ?? 'No film chosen yet';
  const meta = [pick.year, pick.director && `dir. ${pick.director}`].filter(Boolean).join(' · ');
  const myRating = pick.ratings.find((r: MemberRating) => r.id === userId);

  // Scores are strings from numeric, and null for members who haven't rated
  const scores = pick.ratings
    .filter((r: MemberRating) => r.score !== null)
    .map((r: MemberRating) => Number(r.score));

  const average = scores.length
    ? scores.reduce((sum: number, s: number) => sum + s, 0) / scores.length
    : null;

  return (
    <div className="mx-auto max-w-[1180px] px-6 pt-7 pb-20">
      <Link
        href="/ratings"
        className="font-mono text-[11px] uppercase tracking-[.1em] text-muted transition-colors hover:text-accent"
      >
        &lt;-  All ratings
      </Link>

      <div className="mt-6 grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] items-start gap-11">
        <MoviePoster
          posterPath={pick.posterPath}
          title={pick.title}
          label={title}
          size="w500"
          className="w-full max-w-[280px] rounded-[3px]"
        />

        <div className="min-w-0">
          <div className="font-mono text-[11px] uppercase tracking-[.14em] text-accent">
            Round {String(pick.roundNumber).padStart(2, '0')}
          </div>
          <h1
            className={`mt-2.5 text-[44px] font-extrabold leading-none tracking-[-.02em] text-pretty ${
              pick.title ? 'text-bone' : 'text-faint'
            }`}
          >
            {title}
          </h1>
          {meta && <div className="mt-2.5 text-[15px] text-score-mid">{meta}</div>}

          <div className="mt-[30px] flex flex-wrap items-end gap-11">
            <div>
              <Label>Club average</Label>
              <div
                className={`mt-1.5 font-mono text-[52px] font-bold leading-none ${
                  average === null ? 'text-faint' : scoreClass(average)
                }`}
              >
                {average === null ? '—' : formatScore(average)}
              </div>
            </div>
            <dl className="grid gap-[9px]">
              <Fact label="Picked by">
                <span className="font-bold text-bone">{pick.chosenBy}</span>
              </Fact>
              <Fact label="Watched">
                {describeHeldOn(pick.heldOn)}
                {canEdit && (<Link href="/pick" className="ml-2 text-accent hover:text-accent-hover">Edit</Link>)}
              </Fact>
              <Fact label="Spread">
                {scores.length
                  ? `${formatScore(Math.min(...scores))} - ${formatScore(Math.max(...scores))}`
                  : 'Awaiting scores'}
              </Fact>
              <Fact label="Scores in">
                {scores.length} / {pick.ratings.length}
              </Fact>
            </dl>
          </div>
        </div>
      </div>
      {myRating && (
        <RatingForm pickId={pick.id} initialScore={myRating.score} initialReview={myRating.review} />
      )}
      <ReviewGrid ratings={pick.ratings} />
    </div>
  );
}


function Label({ children }: { children: React.ReactNode }) {
  return (
    <span className="font-mono text-[10px] uppercase tracking-[.12em] text-muted">{children}</span>
  );
}

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-baseline gap-2">
      <dt><Label>{label}</Label></dt>
      <dd className="text-sm font-semibold text-bone-dim">{children}</dd>
    </div>
  );
}