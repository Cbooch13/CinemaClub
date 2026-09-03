import 'server-only';
import { cache } from 'react';
import { redirect } from 'next/navigation';
import { desc, asc, eq } from 'drizzle-orm';
import { alias } from 'drizzle-orm/pg-core'
import { auth } from '@/lib/auth/server';
import { db } from '@/lib/db/client';
import { picks, authUser, ratings } from '@/lib/db/schema';

// Gets current authenticated user
export const getCurrentUser = cache(async () => {
  const { data } = await auth.getSession();
  return data?.user ?? null;
});

// Requires an authenticated session, redirects if not logged in
export const requireSession = cache(async () => {
  const user = await getCurrentUser();
  if (!user) redirect('/auth/sign-in');
  return user;
});

// Gets all picks from the database
export const getPicks = cache(async () => {
  const user = await getCurrentUser();
  if (!user) {
    return [];
  }
  return db.select().from(picks).orderBy(asc(picks.heldOn));
});

// Gets all members from the database, ordered by name
export const getMembers = cache(async () => {
  const user = await getCurrentUser();
  if (!user) {
    return [];
  }
  return db.select().from(authUser).orderBy(desc(authUser.name));
});

// Gets all pick and ratings matrix for a specific round (round 0 means all rounds)
export const getRatingsMatrix = cache(async (roundNumber: number) => {
  const user = await getCurrentUser();
  if (!user) {
    return new Map();
  }
  
  const picker = alias(authUser, 'picker'); 
  const rater = alias(authUser, 'rater');

  // Get all picks and their associated ratings, and filters to specific round if needed
  let table = await db.select().from(picks)
    .leftJoin(picker, eq(picks.chosenBy, picker.id))
    .leftJoin(ratings, eq(picks.id, ratings.pickId))
    .leftJoin(rater, eq(ratings.userId, rater.id));
  if (roundNumber !== 0) {
    table = table.filter(row => row.picks.roundNumber === roundNumber);
  }

  // Build the ratings matrix
  let matrix = new Map<string, any>();
  for (const row of table) {
    let entry = matrix.get(row.picks.id);
    if (!entry) {
      entry = {
        chosenBy: row.picker?.name ?? "Unknown",
        roundNumber: row.picks.roundNumber,
        title: row.picks.title,
        director: row.picks.director ?? "Unknown",
        year: row.picks.year ?? "Unknown",
        heldOn: row.picks.heldOn ?? "Unknown",
        ratings: []
      }
      matrix.set(row.picks.id, entry);
    }

    // Add the rating to the entry's ratings array if it exists
    if (row.rater) {
      entry.ratings.push({
        ratedBy: row.rater.name,
        score: row.ratings?.score ?? "Unknown"
      });
    }
  }

  return matrix;
});
