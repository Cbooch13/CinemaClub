// Builders for test data. Writes through the real db client (pointed at the test branch by setup.ts).
import { sql } from 'drizzle-orm';
import { db } from '@/lib/db/client';
import { picks, ratings } from '@/lib/db/schema';

// Wipes all club data between tests (test branch only, enforced in setup.ts).
// neon_auth."user" is owned by Neon Auth, so it allows DELETE but not TRUNCATE;
// deleting users cascades to their sessions and accounts.
export async function resetDb() {
  await db.execute(sql`TRUNCATE TABLE ratings, picks`);
  await db.execute(sql`DELETE FROM neon_auth."user"`);
}

// Raw SQL because the real table has a required "emailVerified" column
// that lib/db/schema.ts doesn't declare
export async function makeUser(name: string) {
  const email = `${name.toLowerCase()}-${crypto.randomUUID().slice(0, 8)}@test.local`;
  const now = new Date().toISOString(); // respects the faked clock
  const { rows } = await db.execute(sql`
    INSERT INTO neon_auth."user" (name, email, "emailVerified", "createdAt", "updatedAt")
    VALUES (${name}, ${email}, false, ${now}, ${now})
    RETURNING id`);
  return { id: rows[0].id as string, name };
}

type PickInput = {
  chosenBy: string;
  roundNumber: number;
  title?: string | null;
  director?: string | null;
  year?: number | null;
  tmdbId?: number | null;
  heldOn?: string | null;
  createdAt?: Date;
};

export async function makePick(input: PickInput) {
  const [pick] = await db.insert(picks).values({
    // Pass title: null explicitly to create a placeholder pick
    title: input.title === undefined ? `Film ${crypto.randomUUID().slice(0, 6)}` : input.title,
    director: input.director ?? null,
    year: input.year ?? null,
    tmdbId: input.tmdbId ?? null,
    heldOn: input.heldOn ?? null,
    chosenBy: input.chosenBy,
    roundNumber: input.roundNumber,
    ...(input.createdAt ? { createdAt: input.createdAt } : {}),
  }).returning();
  return pick;
}

export async function makeRating(input: { userId: string; pickId: string; score: string; review?: string | null }) {
  const [rating] = await db.insert(ratings).values({
    userId: input.userId,
    pickId: input.pickId,
    score: input.score,
    review: input.review ?? null,
  }).returning();
  return rating;
}

// Reads a pick straight from the database, bypassing the DAL
export async function readPick(pickId: string) {
  const [row] = await db.select().from(picks).where(sql`${picks.id} = ${pickId}`);
  return row;
}

// Reads a rating straight from the database, bypassing the DAL
export async function readRating(pickId: string, userId: string) {
  const [row] = await db.select().from(ratings)
    .where(sql`${ratings.pickId} = ${pickId} AND ${ratings.userId} = ${userId}`);
  return row;
}
