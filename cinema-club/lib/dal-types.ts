// Shapes returned by the Data Access Layer (lib/dal.ts).
// Type-only: safe to import from client components.
import type { authUser, picks } from '@/lib/db/schema';

// Raw table rows
export type Member = typeof authUser.$inferSelect;
export type PickRow = typeof picks.$inferSelect;

// Just a member's id and name, for passing to client components
export type MemberSummary = Pick<Member, 'id' | 'name'>;

// Movie fields sent to submitMyPick
export type PickMovieInput = {
  tmdbId: number | null;
  title: string;
  year: number | null;
  director: string | null;
  posterPath: string | null;
};

// getCurrentRoundBoard
export type BoardEntry = {
  id: string;
  chosenById: string;
  chosenBy: string;
  title: string | null;
  director: string;
  year: number | string; // "Unknown" when missing
  heldOn: string; // "No date yet" when missing
  posterPath: string | null;
};

// getNextPick
export type NextPick = {
  chosenBy: string;
  title: string | null;
  director: string;
  year: number | string; // "Unknown" when missing
  heldOn: string; // "No date yet" when missing
  posterPath: string | null;
};

// getRatingsMatrix
export type MatrixRating = {
  ratedBy: string;
  score: string;
};

export type MatrixEntry = {
  id: string;
  chosenBy: string;
  roundNumber: number;
  title: string | null;
  director: string;
  year: number | string; // "Unknown" when missing
  heldOn: string; // "Unknown" when missing
  posterPath: string | null;
  ratings: MatrixRating[];
};

export type RatingsMatrix = Map<string, MatrixEntry>;

// getRandomReviews
export type ReviewSnippet = {
  ratedBy: string;
  review: string | null;
  title: string | null;
  score: string;
};

// getPickById: one entry per club member, nulls if they haven't rated
export type MemberRating = {
  id: string;
  name: string;
  score: string | null;
  review: string | null;
  updatedAt: Date | null;
};

export type PickDetails = {
  id: string;
  title: string | null;
  director: string | null;
  year: number | null;
  heldOn: string | null;
  tmdbId: number | null;
  roundNumber: number;
  ratings: MemberRating[];
  posterPath: string | null;
  chosenBy: string;
  chosenById: string;
};
