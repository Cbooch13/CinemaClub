export default function RemainingMembers({ members }: { members: { id: string; name: string }[] }) {
  return (
    <div>
      <div className="mb-5 flex items-baseline gap-3 border-b border-hairline pb-2.5">
        <h2 className="text-[15px] font-extrabold uppercase tracking-[.18em] text-bone">Still to Pick</h2>
        <span className="font-mono text-[11px] text-muted">{members.length} Left</span>
      </div>

      {members.length === 0 ? (
        <p className="text-[13px] text-faint">Everyone has picked this round.</p>
      ) : (
        <ul>
          {members.map((member) => (
            <li key={member.id} className="flex items-center gap-4 border-b border-hairline-soft py-3.5">
              <div className="min-w-0 flex-1">
                <div className="text-[15px] font-bold tracking-[.02em] text-bone">{member.name}</div>
              </div>
              <span className="shrink-0 whitespace-nowrap rounded-[2px] border border-hairline px-[7px] py-1 font-mono text-[10px] uppercase tracking-[.12em] text-muted">
                Waiting
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}