import { getPicks } from '@/lib/dal';

export const dynamic = 'force-dynamic';

export default async function RatingsPage() {
  const allPicks = await getPicks()

  return (
    <main className="p-8">
      <h1 className="mb-4 text-2xl font-bold">Movie Picks</h1>
      <ul className="space-y-2">
        {allPicks.map((pick) => (
          <li key={pick.id} className="rounded border p-3">
            <p>{pick.title}</p>
          </li>
        ))}
      </ul>
    </main>
  );
}