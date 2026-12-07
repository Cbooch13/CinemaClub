// One-off: fills picks.poster_path from TMDB using the existing tmdb_id.
// Dry run by default; pass --write to apply.
//   npx tsx --env-file=.env lib/utils/fill_poster_paths.ts [--write]

import { and, eq, isNull, isNotNull } from 'drizzle-orm';
import { db } from '../db/client';
import { picks } from '../db/schema';

const WRITE = process.argv.includes('--write');
const KEY = process.env.TMDB_API_KEY;

//Gets poster path from TMDB for a given tmdbId, returns null if not found
async function getPosterPath(tmdbId: number): Promise<string | null> {
  const res = await fetch(`https://api.themoviedb.org/3/movie/${tmdbId}?api_key=${KEY}`);
  if (res.status === 404 || !res.ok) return null;
  //if (!res.ok) throw new Error(`TMDB ${res.status} for ${tmdbId}`);
  const movie = (await res.json()) as { poster_path: string | null };
  return movie.poster_path;
}

async function main() {
  if (!KEY) {
    console.error('Missing TMDB_API_KEY');
    process.exit(1);
  }

  //Only select picks that are missing a poster path, and have a tmdbId
  const rows = await db
    .select({ id: picks.id, tmdbId: picks.tmdbId, title: picks.title })
    .from(picks)
    .where(and(isNotNull(picks.tmdbId), isNull(picks.posterPath)));

  console.log(`${rows.length} pick(s) missing a poster${WRITE ? '' : ' (dry run, pass --write to apply)'}\n`);

  const problems: string[] = [];
  let updated = 0;

  for (const p of rows) {
    if (!p.tmdbId) {
      continue;
    }

    const posterPath = await getPosterPath(p.tmdbId);
    if (!posterPath) {
      problems.push(`${p.title} (tmdb ${p.tmdbId}): no poster on TMDB or id not found`);
      continue;
    }

    console.log(`${WRITE ? 'UPDATE' : 'would update'}  ${p.title} -> ${posterPath}`);

    if (WRITE) {
      await db
        .update(picks)
        .set({ posterPath })
        .where(and(eq(picks.id, p.id), isNull(picks.posterPath)));
      updated++;
    }

    await new Promise((r) => setTimeout(r, 50)); // stay well under TMDB's rate limit
  }

  console.log(`\n${WRITE ? `Updated ${updated}.` : 'Dry run complete.'}`);
  if (problems.length) {
    console.log(`\nNeeds attention (${problems.length}):`);
    for (const p of problems) console.log(`  - ${p}`);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});