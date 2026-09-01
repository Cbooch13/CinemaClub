import { db } from '@/lib/db/client';
import { pick } from '@/lib/db/schema';
import { desc, eq } from 'drizzle-orm';

export const dynamic = 'force-dynamic';

export default async function RatingsPage() {
  const allPicks = await db
    .select()
    .from(pick)
    .orderBy(desc(pick.roundNumber))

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