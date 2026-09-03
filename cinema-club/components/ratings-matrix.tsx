

export default function RatingsMatrix({ matrix, members }: { matrix: Map<string, any>, members: any[] }) {
  let rows = [];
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

function MatrixHeader({ members }: { members: any[] }) {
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

function MatrixRow({ pick, members }: { pick: any, members: any[] }) {
  return (
    <li
      className="grid items-center gap-3 border-b border-hairline py-3"
      style={{ gridTemplateColumns: `1fr repeat(${members.length}, 90px)` }}
    >
      <div>
        <div className="font-bold text-bone">
          {pick.title} <span className="font-normal text-muted">({pick.year})</span>
        </div>
        <div className="mt-1 text-sm text-bone-dim">Directed by: {pick.director}</div>
        <div className="mt-1 text-sm text-bone-dim">Chosen by: <span className="text-accent">{pick.chosenBy}</span></div>
      </div>

      {members.map((m) => {
        const rating = pick.ratings.find((r: { ratedBy: string, score: string }) => r.ratedBy === m.name);
        return (
          <div key={m.id} className="text-center font-mono text-sm text-bone-dim">
            {rating ? rating.score : '—'}
          </div>
        );
      })}
    </li>
  );
}