import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const fetchMock = vi.fn();

// Minimal stand-in for a fetch Response
function respond(body: unknown, ok = true) {
  return { ok, json: async () => body } as Response;
}

let searchMovies: typeof import('@/lib/tmdb').searchMovies;
let getMovie: typeof import('@/lib/tmdb').getMovie;

beforeEach(async () => {
  vi.stubEnv('TMDB_API_KEY', 'test-key');
  vi.stubGlobal('fetch', fetchMock);
  fetchMock.mockReset();
  // lib/tmdb.ts reads the API key at import time, so re-import after setting it
  vi.resetModules();
  ({ searchMovies, getMovie } = await import('@/lib/tmdb'));
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe('searchMovies', () => {
  it('encodes the query and maps results', async () => {
    fetchMock.mockResolvedValue(respond({
      results: [{ id: 348, title: 'Alien', release_date: '1979-05-25', poster_path: '/alien.jpg' }],
    }));

    const results = await searchMovies('alien & co');

    const url = fetchMock.mock.calls[0][0] as string;
    expect(url).toContain('/search/movie?api_key=test-key');
    expect(url).toContain('query=alien%20%26%20co');
    expect(results).toEqual([{ tmdbId: 348, title: 'Alien', year: 1979, posterPath: '/alien.jpg' }]);
  });

  it('gives a null year and poster when TMDB has none', async () => {
    fetchMock.mockResolvedValue(respond({
      results: [
        { id: 1, title: 'Empty Date', release_date: '', poster_path: null },
        { id: 2, title: 'No Date' },
      ],
    }));

    expect(await searchMovies('x')).toEqual([
      { tmdbId: 1, title: 'Empty Date', year: null, posterPath: null },
      { tmdbId: 2, title: 'No Date', year: null, posterPath: null },
    ]);
  });

  it('returns [] when TMDB responds with an error', async () => {
    fetchMock.mockResolvedValue(respond({}, false));
    expect(await searchMovies('x')).toEqual([]);
  });
});

describe('getMovie', () => {
  it('picks the director out of the credits', async () => {
    fetchMock.mockResolvedValue(respond({
      id: 348, title: 'Alien', release_date: '1979-05-25', poster_path: '/alien.jpg',
      credits: { crew: [
        { job: 'Producer', name: 'Gordon Carroll' },
        { job: 'Director', name: 'Ridley Scott' },
      ] },
    }));

    const movie = await getMovie(348);

    expect(fetchMock.mock.calls[0][0]).toContain('/movie/348?api_key=test-key&append_to_response=credits');
    expect(movie).toEqual({ tmdbId: 348, title: 'Alien', year: 1979, director: 'Ridley Scott', posterPath: '/alien.jpg' });
  });

  it('gives a null director when none is credited', async () => {
    fetchMock.mockResolvedValue(respond({ id: 1, title: 'X', credits: { crew: [{ job: 'Writer', name: 'Y' }] } }));
    expect((await getMovie(1))?.director).toBeNull();

    fetchMock.mockResolvedValue(respond({ id: 1, title: 'X' }));
    expect((await getMovie(1))?.director).toBeNull();
  });

  it('returns null when TMDB responds with an error', async () => {
    fetchMock.mockResolvedValue(respond({}, false));
    expect(await getMovie(999)).toBeNull();
  });
});
