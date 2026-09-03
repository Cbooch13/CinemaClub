import { getRatingsMatrix, getMembers } from '@/lib/dal';
import RatingsMatrix from '@/components/ratings-matrix';

export default async function RatingsPage() {
  const allPicks = await getRatingsMatrix(0);
  const allMembers = await getMembers();

  return (
    <main className="p-8">
      <h1 className="mb-4 text-2xl font-bold">Movie Picks</h1>
      <RatingsMatrix matrix={allPicks} members={allMembers} />
    </main>
  );
}