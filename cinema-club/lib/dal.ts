// Data Access Layer - the only place where the database is accessed directly
import 'server-only';
import { cache } from 'react';
import { redirect } from 'next/navigation';
import { desc, asc, eq, max, count, notInArray,
        and, isNotNull, lt, isNull, gte, sql, or,
        ne} from 'drizzle-orm';
import { alias } from 'drizzle-orm/pg-core'
import { auth } from '@/lib/auth/server';
import { db } from '@/lib/db/client';
import { picks, authUser, ratings } from '@/lib/db/schema';
import { getDateString } from '@/lib/format';
import type {
  Member, PickRow, PickMovieInput, BoardEntry, NextPick,
  MatrixEntry, RatingsMatrix, ReviewSnippet, PickDetails, MemberRating,
} from '@/lib/dal-types';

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
export const getPicks = cache(async (): Promise<PickRow[]> => {
  const user = await getCurrentUser();
  if (!user) {
    return [];
  }
  return db.select().from(picks).orderBy(asc(picks.heldOn));
});

// Gets all members from the database, ordered by name
export const getMembers = cache(async (): Promise<Member[]> => {
  const user = await getCurrentUser();
  if (!user) {
    return [];
  }
  return db.select().from(authUser).orderBy(desc(authUser.name));
});

// Gets all pick and ratings matrix for a specific round (round 0 means all rounds)
export const getRatingsMatrix = cache(async (roundNumber: number): Promise<RatingsMatrix> => {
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
  const matrix: RatingsMatrix = new Map<string, MatrixEntry>();
  for (const row of table) {
    let entry = matrix.get(row.picks.id);
    if (!entry) {
      entry = {
        id: row.picks.id,
        chosenBy: row.picker?.name ?? "Unknown",
        roundNumber: row.picks.roundNumber,
        title: row.picks.title,
        director: row.picks.director ?? "Unknown",
        year: row.picks.year ?? "Unknown",
        heldOn: row.picks.heldOn ?? "Unknown",
        posterPath: row.picks.posterPath,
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

// Gets current round number
export const getCurrentRound = cache(async (): Promise<number> => {
  const user = await getCurrentUser();
  if (!user) {
    return -1;
  }
  
  //Gets current round
  const [{ maxRound }] = await db.select({ maxRound: max(picks.roundNumber) }).from(picks);
  if (!maxRound) { // If there are no rounds yet, start round 1
    return 1;
  }

  const [{ value: membersCount }] = await db.select({ value: count() }).from(authUser);
  
  //Checks if the last round is complete by comparing the number of members to the number of watched movies
  const today = getDateString();
  const [{ value: watchedCount}] = await db.select({ value: count() }).from(picks)
    .where(and(eq(picks.roundNumber, maxRound), isNotNull(picks.heldOn), lt(picks.heldOn, today)));

  //If last round is complete, the next round should be maxRound + 1
  return membersCount == watchedCount ? maxRound + 1 : maxRound;
});

// Gets all picks from current round 
export const getCurrentRoundPicks = cache(async (): Promise<PickRow[]> => {
  const user = await getCurrentUser();
  if (!user) {
    return [];
  }
  
  const currentRound = await getCurrentRound();

  return db.select().from(picks).where(eq(picks.roundNumber, currentRound));
});

// Gets the board for the current round, ordered by the date the picks were held on
export const getCurrentRoundBoard = cache(async (): Promise<BoardEntry[]> => {
  const user = await getCurrentUser();
  if (!user) {
    return [];
  }

  const currentRound = await getCurrentRound();

  const boardDB = await db.select().from(picks)
    .leftJoin(authUser, eq(picks.chosenBy, authUser.id))
    .where(eq(picks.roundNumber, currentRound))
    .orderBy(asc(picks.heldOn));

  const board: BoardEntry[] = [];
  for (const row of boardDB) {
    board.push({
      id: row.picks.id,
      chosenById: row.picks.chosenBy,
      chosenBy: row.user?.name ?? "Unknown",
      title: row.picks.title,
      director: row.picks.director ?? "Unknown",
      year: row.picks.year ?? "Unknown",
      heldOn: row.picks.heldOn ?? "No date yet",
      posterPath: row.picks.posterPath
    });
  }

  return board;
});

// Gets the members who have not yet made a pick in the current round
export const getRemainingRoundMembers = cache(async (): Promise<Member[]> => {
  const user = await getCurrentUser();
  if (!user) {
    return [];
  }

  //Gets members of current round who have picked
  const currentRound = await getCurrentRound();
  const pickedMembers = await db.select({ id: picks.chosenBy })
    .from(picks).where(eq(picks.roundNumber, currentRound));
  const pickedIDs = pickedMembers.map(member => member.id);

  //Gets members of current round who have not picked yet
  const unpickedMembers = await db.select()
    .from(authUser)
    .where(notInArray(authUser.id, pickedIDs))
  return unpickedMembers;
});

// Flattens picks + authUser join rows
function formatNextPick(rows: { picks: PickRow; user: Member | null }[]): NextPick[] {
  return rows.map(row => ({
    chosenBy: row.user?.name ?? "Unknown",
    title: row.picks.title,   
    director: row.picks.director ?? "Unknown",
    year: row.picks.year ?? "Unknown",
    heldOn: row.picks.heldOn ?? "No date yet",
    posterPath: row.picks.posterPath
  }));
}

// Gets the next pick in the current round
export const getNextPick = cache(async (): Promise<NextPick[]> => {
  const user = await getCurrentUser();
  if (!user) {
    return [];
  }

  // Gets the next pick that hasn't chosen a date yet or the next pick that has a date in the future
  const today = getDateString();
  const latestPick = await db.select().from(picks)
    .leftJoin(authUser, eq(picks.chosenBy, authUser.id))
    .where(or(isNull(picks.heldOn), gte(picks.heldOn, today)))
    .orderBy(asc(picks.createdAt))
    .limit(1);
  if (latestPick.length > 0) {
    return formatNextPick(latestPick);
  }

  return [];
});

export const getRandomReviews = cache(async (): Promise<ReviewSnippet[]> => {
  const user = await getCurrentUser();
  if (!user) {
    return [];
  }

  // Gets 3 random reviews that have been written
  const reviewsDB = await db.select().from(ratings)
    .innerJoin(authUser, eq(ratings.userId, authUser.id))
    .innerJoin(picks, eq(ratings.pickId, picks.id))
    .where(isNotNull(ratings.review))
    .orderBy(sql`RANDOM()`)
    .limit(3);

  const reviews: ReviewSnippet[] = [];
  for (const row of reviewsDB) {
    reviews.push({
      ratedBy: row.user.name,
      review: row.ratings.review,
      title: row.picks.title,
      score: row.ratings.score,
    });
  }
  return reviews;
});

// Gets pick details
export const getPickById = cache(async (pickId: string): Promise<PickDetails | null> => {
  const user = await getCurrentUser();
  if (!user) {
    return null;
  }

  const pickDB = await db.select().from(picks)
    .leftJoin(ratings, eq(picks.id, ratings.pickId))
    .where(eq(picks.id, pickId))
    .catch(() => null); // Returns null if the pickId is invalid


  //Returns null if no pick is found with the given id
  if (!pickDB || pickDB.length === 0) {
    return null;
  }

  const membersDB = await getMembers();

  //Formats the pick and its ratings into a single object
  const ratingFormatted: MemberRating[] = membersDB.map(mem => {
      const rating = pickDB.find(row => row.ratings?.userId === mem.id);
      return {
        id: mem.id,
        name: mem.name,
        score: rating?.ratings?.score ?? null,
        review: rating?.ratings?.review ?? null,
        updatedAt: rating?.ratings?.updatedAt ?? null
      };
  });

  const pickDetails: PickDetails = {
    id: pickDB[0].picks.id,
    title: pickDB[0].picks.title,
    director: pickDB[0].picks.director,
    year: pickDB[0].picks.year,
    heldOn: pickDB[0].picks.heldOn,
    tmdbId: pickDB[0].picks.tmdbId,
    roundNumber: pickDB[0].picks.roundNumber,
    ratings: ratingFormatted,
    posterPath: pickDB[0].picks.posterPath,
    chosenBy: membersDB.find(mem => mem.id === pickDB[0].picks.chosenBy)?.name ?? "Unknown",
    chosenById: pickDB[0].picks.chosenBy,
  };

  return pickDetails;
});

// Gets the current user's pick for the current round, if they have one
export const getMyPick = cache(async (): Promise<PickRow | null> => {
  const user = await getCurrentUser();
  if (!user) {
    return null;
  }

  const currentRound = await getCurrentRound();
  const myPickDB = await db.select().from(picks)
    .where(and(eq(picks.chosenBy, user.id), eq(picks.roundNumber, currentRound)))
    .limit(1);

  if (myPickDB.length === 0) {
    return null;
  }

  return myPickDB[0];
});

export async function submitMyPick(movie: PickMovieInput, heldOn: string | null): Promise<string | null> {
  // Requires an authenticated session, redirects if not logged in
  const user = await requireSession();

  const currentRound = await getCurrentRound();
  const pick = await db.insert(picks).values({
    ...movie,
    chosenBy: user.id,
    heldOn: heldOn,
    roundNumber: currentRound,
  }).onConflictDoUpdate({
    target: [picks.chosenBy, picks.roundNumber],
    set: {...movie, heldOn},
    setWhere: isNull(picks.title) // Only update if the title is null (the pick hasn't been set yet)
  })
  .returning({id: picks.id});

  //Returns the id of the newly inserted pick, or null if the insert failed (e.g. due to a conflict)
  if (pick.length === 0) {
    return null;
  } else {
    return pick[0].id;
  }

  }

  export async function setWatchDate(pickId: string, heldOn: string | null) {
    const user = await requireSession();

    await db.update(picks)
      .set({ heldOn: heldOn })
      .where(and(eq(picks.id, pickId), eq(picks.chosenBy, user.id)))
  
  }

  // Submits a rating for a pick, or updates it if the user has already rated it, returns
  // false if the pick doesn't exist, otherwise returns true
  export async function submitMyRating(pickId: string, score: string, review: string | null) {
    const user = await requireSession();

    const pick = await db.select().from(picks)
    .where(eq(picks.id, pickId)).limit(1)
    .catch(() => []); // Returns empty if the pickId is invalid
  
    if (pick.length === 0) {
      return false; // Pick not found
    }
    await db.insert(ratings)
      .values({ pickId, userId: user.id, score, review })
      .onConflictDoUpdate({
        target: [ratings.pickId, ratings.userId],
        set: { score, review, updatedAt: new Date() },
        // Only update if the score or review has changed
        setWhere: or(
          ne(ratings.score, score), 
          sql`${ratings.review} IS DISTINCT FROM ${review}`)
        });

    return true;
    }
