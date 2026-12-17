import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }));
// Mocking the DAL means server-only and the database client are never loaded
vi.mock('@/lib/dal', () => ({ submitMyRating: vi.fn() }));

import { revalidatePath } from 'next/cache';
import { submitRating } from '@/app/ratings/[id]/actions';
import { submitMyRating } from '@/lib/dal';

function form(fields: Record<string, string>) {
  const fd = new FormData();
  for (const [key, value] of Object.entries(fields)) fd.set(key, value);
  return fd;
}

const SCORE_ERROR = { error: 'Score must be a number between 0 and 10' };

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(submitMyRating).mockResolvedValue(true);
});

describe('submitRating', () => {
  it('saves the rating and refreshes every page that shows it', async () => {
    const result = await submitRating(null, form({ pickId: 'p1', score: '7.5', review: '  Tense  ' }));

    expect(result).toEqual({ success: true });
    expect(submitMyRating).toHaveBeenCalledWith('p1', '7.50', 'Tense');
    expect(revalidatePath).toHaveBeenCalledWith('/');
    expect(revalidatePath).toHaveBeenCalledWith('/ratings');
    expect(revalidatePath).toHaveBeenCalledWith('/ratings/p1');
  });

  it('rounds the score to two decimals', async () => {
    await submitRating(null, form({ pickId: 'p1', score: '7.456' }));
    expect(submitMyRating).toHaveBeenCalledWith('p1', '7.46', null);
  });

  it('saves a blank or missing review as null', async () => {
    await submitRating(null, form({ pickId: 'p1', score: '8', review: '   ' }));
    expect(submitMyRating).toHaveBeenLastCalledWith('p1', '8.00', null);

    await submitRating(null, form({ pickId: 'p1', score: '8' }));
    expect(submitMyRating).toHaveBeenLastCalledWith('p1', '8.00', null);
  });

  it('rejects a missing pick id without touching the database', async () => {
    expect(await submitRating(null, form({ score: '7' }))).toEqual({ error: 'Invalid pick ID' });
    expect(submitMyRating).not.toHaveBeenCalled();
  });

  it.each(['', '   ', 'abc', '-1', '10.01', 'Infinity'])('rejects the score %j', async (score) => {
    expect(await submitRating(null, form({ pickId: 'p1', score }))).toEqual(SCORE_ERROR);
    expect(submitMyRating).not.toHaveBeenCalled();
  });

  it('rejects a missing score', async () => {
    expect(await submitRating(null, form({ pickId: 'p1' }))).toEqual(SCORE_ERROR);
  });

  it.each([['0', '0.00'], ['10', '10.00']])('accepts the boundary score %s', async (score, saved) => {
    expect(await submitRating(null, form({ pickId: 'p1', score }))).toEqual({ success: true });
    expect(submitMyRating).toHaveBeenCalledWith('p1', saved, null);
  });

  it('limits reviews to 2000 characters', async () => {
    expect(await submitRating(null, form({ pickId: 'p1', score: '7', review: 'x'.repeat(2001) })))
      .toEqual({ error: 'Review must be 2000 characters or less' });
    expect(submitMyRating).not.toHaveBeenCalled();

    expect(await submitRating(null, form({ pickId: 'p1', score: '7', review: 'x'.repeat(2000) })))
      .toEqual({ success: true });
  });

  it('reports a pick that does not exist and refreshes nothing', async () => {
    vi.mocked(submitMyRating).mockResolvedValue(false);

    expect(await submitRating(null, form({ pickId: 'p1', score: '7' }))).toEqual({ error: 'Pick not found' });
    expect(revalidatePath).not.toHaveBeenCalled();
  });
});
