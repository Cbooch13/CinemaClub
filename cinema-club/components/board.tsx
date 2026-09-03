const POSTER_PLACEHOLDER = {
  backgroundColor: 'var(--color-surface)',
  backgroundImage:
    'repeating-linear-gradient(115deg, var(--color-surface-raised) 0px, var(--color-surface-raised) 6px, var(--color-surface) 6px, var(--color-surface) 12px)',
};

const BADGE =
  'shrink-0 whitespace-nowrap rounded-[2px] border px-[7px] py-1 font-mono text-[10px] uppercase tracking-[.12em]';

export default function Board({ board, totalMembers }: { board: any[]; totalMembers: number }) {
  const pickedCount = board.filter((pick) => pick.title).length;

  return (
    <div>
      <div className="mb-5 flex items-baseline gap-3 border-b border-hairline pb-2.5">
        <h2 className="text-[15px] font-extrabold uppercase tracking-[.18em] text-bone">The Board</h2>
        <span className="font-mono text-[11px] text-muted">
          {pickedCount} / {totalMembers} Picked
        </span>
      </div>

      {board.length === 0 ? (
        <p className="text-[13px] text-faint">No picks yet this round.</p>
      ) : (
        <ul>
          {board.map((pick, i) => {
            const onTheClock = !pick.title;
            return (
              <li key={i} className="flex items-center gap-4 border-b border-hairline-soft py-3.5">
                <span className="w-[18px] shrink-0 font-mono text-[11px] text-faint">{i + 1}</span>

                {onTheClock ? (
                  <div className="h-[84px] w-14 shrink-0 rounded-[2px] border border-dashed border-hairline-warn" />
                ) : (
                  <div
                    className="h-[84px] w-14 shrink-0 rounded-[2px] border border-hairline"
                    style={POSTER_PLACEHOLDER}
                  />
                )}

                <div className="min-w-0 flex-1">
                  <div className="text-[15px] font-bold tracking-[.02em] text-bone">{pick.chosenBy}</div>
                  <div
                    className={`mt-[3px] truncate text-[13px] ${
                      onTheClock ? 'italic text-faint' : 'text-score-mid'
                    }`}
                  >
                    {onTheClock ? 'Not picked yet' : `${pick.title} (${pick.year})`}
                  </div>
                </div>

                <span
                  className={
                    onTheClock
                      ? `${BADGE} border-hairline-warn text-accent`
                      : `${BADGE} border-hairline text-muted`
                  }
                >
                  {onTheClock ? 'On the clock' : pick.heldOn}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}