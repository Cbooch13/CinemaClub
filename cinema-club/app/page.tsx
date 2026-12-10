import {
  getCurrentRoundBoard,
  getNextPick,
  getRemainingRoundMembers,
  getRandomReviews,
  getCurrentUser,
  getMyPick
} from '@/lib/dal';
import Link from 'next/link';
import Board from '@/components/board';
import RemainingMembers from '@/components/remaining-members';
import UpNext from '@/components/up-next';
import ReviewFeed from '@/components/review-feed';
import PickBanner from '@/components/pick-banner';

// Server components using auth methods must be rendered dynamically
export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [user, board, upNext, remainingMembers, reviews] = await Promise.all([
    getCurrentUser(),
    getCurrentRoundBoard(),
    getNextPick(),
    getRemainingRoundMembers(),
    getRandomReviews(),
    getMyPick()
  ]);
  // Determine if the current user has already picked this round
  const myPick = await getMyPick();
  const notPicked = myPick?.title === null || remainingMembers.some((m) => m.id === user?.id);

  return (
    <main className="mx-auto w-full max-w-[1180px] px-6 pt-7 pb-20">
      {notPicked && <PickBanner />}
      <div className="grid grid-cols-1 gap-11 md:grid-cols-2">
        {/* Left column: who picked, who hasn't, and the actions */}
        <div>
          <Board board={board} totalMembers={board.length + remainingMembers.length} />

          <div className="mt-10">
            <RemainingMembers members={remainingMembers} />
          </div>

          <div className="mt-[22px] flex flex-wrap gap-2.5">
            <Link
              href="/spinner"
              className="rounded-[3px] bg-accent px-[18px] py-3 text-[11px] font-extrabold uppercase tracking-[.16em] text-accent-ink transition-colors hover:bg-accent-hover"
            >
              Open spinner
            </Link>
            <Link
              href="/ratings"
              className="rounded-[3px] border border-border px-[18px] py-3 text-[11px] font-bold uppercase tracking-[.16em] text-bone-dim transition-colors hover:border-faint"
            >
              &lt;- All ratings
            </Link>
          </div>
        </div>

        {/* Right column: what's next, then the review feed */}
        <div>
          <UpNext pick={upNext} />

          <div className="mt-10">
            <ReviewFeed reviews={reviews} />
          </div>
        </div>
      </div>
    </main>
  );
}