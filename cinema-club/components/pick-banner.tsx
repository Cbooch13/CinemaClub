import Link from 'next/link';

export default function PickBanner() {
  return (
    <div className="mb-11 flex flex-wrap items-center gap-5 border border-hairline-warn px-6 py-5">
      <div className="min-w-0 flex-1">
        <div className="mt-1.5 text-[22px] font-extrabold tracking-[-.01em] text-bone">You haven&apos;t picked yet this round</div>
        <div className="mt-1 text-[13px] text-score-mid">Search for a movie and submit it to the board.</div>
      </div>
      <Link
        href="/pick"
        className="rounded-[3px] bg-accent px-[18px] py-3 text-[11px] font-extrabold uppercase tracking-[.16em] text-accent-ink transition-colors hover:bg-accent-hover"
      >
        Submit your pick
      </Link>
    </div>
  );
}