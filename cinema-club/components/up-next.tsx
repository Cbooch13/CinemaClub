import MoviePoster from "./movie-poster";
import type { NextPick } from "@/lib/dal-types";

export default function UpNext({ pick }: { pick: NextPick[] }) {
  const next = pick[0];
  const onTheClock = next && !next.title;

  return (
    <div>
      <div className="mb-5 border-b border-hairline pb-2.5">
        <h2 className="text-[15px] font-extrabold uppercase tracking-[.18em] text-bone">Up Next</h2>
      </div>

      {pick.length === 0 ? (
        <p className="text-[13px] text-faint">Nothing pending, time for a spin!</p>
      ) : (
        <div className="flex gap-5">
          <MoviePoster
            posterPath={next.posterPath}
            title={next.title}
            pending={onTheClock}
            size="w342"
            className="w-[150px] rounded-[3px]"
          />

          <div className="min-w-0 flex-1">
            <div className="font-mono text-[10px] uppercase tracking-[.14em] text-accent">
              {onTheClock ? 'On the clock' : next.heldOn}
            </div>

            <h3
              className={`mt-2 mb-1 text-[24px] font-extrabold leading-[1.1] tracking-[-.01em] ${
                onTheClock ? 'text-faint' : 'text-bone'
              }`}
            >
              {onTheClock ? 'No movie chosen yet' : `${next.title} (${next.year})`}
            </h3>

            {!onTheClock && (
              <div className="text-[13px] text-score-mid">Directed by: {next.director}</div>
            )}

            <p className="mt-4 text-[13px] leading-[1.6] text-bone-dim">
              {onTheClock ? (
                <>Waiting on <span className="font-bold text-bone">{next.chosenBy}</span> to choose.</>
              ) : (
                <>Picked by <span className="font-bold text-bone">{next.chosenBy}</span>.</>
              )}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}