//TDMB API wrapper for searching and retrieving movie information

import 'server-only';

const KEY = process.env.TMDB_API_KEY!;
const BASE = 'https://api.themoviedb.org/3';

// Extracts the year from a date string in the format "YYYY-MM-DD"
const yearOf = (d?: string) => (d ? Number(d.slice(0, 4)) : null);

export type Movie = {
  tmdbId: number;
  title: string;
  year: number | null;
  posterPath: string | null;
};

// Raw TMDB API response shapes (only the fields we read)
type TmdbMovieResult = {
  id: number;
  title: string;
  release_date?: string;
  poster_path?: string | null;
};

type TmdbCrewMember = { job: string; name: string };

// Searches for movies based on a query string and returns an array of movie objects
export async function searchMovies(q: string) {
  const res = await fetch(`${BASE}/search/movie?api_key=${KEY}&query=${encodeURIComponent(q)}`);
  if (!res.ok) return [];
  const { results } = await res.json();
  return (results as TmdbMovieResult[]).map((m) => ({
    tmdbId: m.id,
    title: m.title,
    year: yearOf(m.release_date),
    posterPath: m.poster_path ?? null,
  }));
}

// Fetches detailed information about a movie by its TMDB ID, including its director and poster path
export async function getMovie(tmdbId: number) {
  const res = await fetch(`${BASE}/movie/${tmdbId}?api_key=${KEY}&append_to_response=credits`);
  if (!res.ok) return null;
  const m = await res.json();

  // Extract the director's name from the credits, if available
  const director = (m.credits?.crew?.find((c: TmdbCrewMember) => c.job === 'Director')?.name ?? null);

  return {
    tmdbId: m.id,
    title: m.title,
    year: yearOf(m.release_date),
    director: director, //Joins co-directors
    posterPath: m.poster_path ?? null,
  };
}