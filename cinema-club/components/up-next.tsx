const POSTER_PLACEHOLDER = {
  backgroundColor: 'var(--color-surface)',
  backgroundImage:
    'repeating-linear-gradient(115deg, var(--color-surface-raised) 0px, var(--color-surface-raised) 10px, var(--color-surface) 10px, var(--color-surface) 20px)',
};

export default function UpNext({ pick }: { pick: any[] }) {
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
          {onTheClock ? (
            <div className="aspect-[2/3] w-[150px] shrink-0 rounded-[3px] border border-dashed border-hairline-warn" />
          ) : (
            <div
              className="aspect-[2/3] w-[150px] shrink-0 rounded-[3px] border border-hairline"
              style={POSTER_PLACEHOLDER}
            />
          )}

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