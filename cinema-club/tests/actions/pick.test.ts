import { beforeEach, describe, expect, it, vi } from 'vitest';

// The real redirect() throws to stop the action; mimic that so we can assert the URL
vi.mock('next/navigation', () => ({
  redirect: vi.fn((url: string) => {
    throw new Error(`NEXT_REDIRECT:${url}`);
  }),
}));
vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }));
// Mocking these means server-only and the database client are never loaded
vi.mock('@/lib/dal', () => ({ submitMyPick: vi.fn(), setWatchDate: vi.fn() }));
vi.mock('@/lib/tmdb', () => ({ getMovie: vi.fn() }));

import { revalidatePath } from 'next/cache';
import { createPick, updateWatchDate } from '@/app/pick/actions';
import { submitMyPick, setWatchDate } from '@/lib/dal';
import { getMovie } from '@/lib/tmdb';

const ALIEN = { tmdbId: 348, title: 'Alien', year: 1979, director: 'Ridley Scott', posterPath: '/alien.jpg' };

function form(fields: Record<string, string>) {
  const fd = new FormData();
  for (const [key, value] of Object.entries(fields)) fd.set(key, value);
  return fd;
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(getMovie).mockResolvedValue(ALIEN);
  vi.mocked(submitMyPick).mockResolvedValue('pick-id');
});

describe('createPick', () => {
  it('submits the TMDB movie (not form data) and redirects home', async () => {
    const fd = form({ tmdbId: '348', heldOn: '2026-12-20', title: 'Spoofed Title' });

    await expect(createPick(fd)).rejects.toThrow('NEXT_REDIRECT:/');

    expect(getMovie).toHaveBeenCalledWith(348);
    expect(submitMyPick).toHaveBeenCalledWith(ALIEN, '2026-12-20');
    expect(revalidatePath).toHaveBeenCalledWith('/');
  });

  it('treats a blank or missing watch date as null', async () => {
    await expect(createPick(form({ tmdbId: '348', heldOn: '' }))).rejects.toThrow('NEXT_REDIRECT:/');
    expect(submitMyPick).toHaveBeenLastCalledWith(ALIEN, null);

    await expect(createPick(form({ tmdbId: '348' }))).rejects.toThrow('NEXT_REDIRECT:/');
    expect(submitMyPick).toHaveBeenLastCalledWith(ALIEN, null);
  });

  it.each([
    ['a non-numeric id', { tmdbId: 'abc' }],
    ['a decimal id', { tmdbId: '1.5' }],
    ['a missing id', {}],
  ])('rejects %s', async (_label, fields) => {
    await expect(createPick(form(fields))).rejects.toThrow('NEXT_REDIRECT:/pick?error=invalid');
    expect(getMovie).not.toHaveBeenCalled();
    expect(submitMyPick).not.toHaveBeenCalled();
  });

  it('sends you back to /pick when you already have a pick this round', async () => {
    vi.mocked(submitMyPick).mockResolvedValue(null);

    await expect(createPick(form({ tmdbId: '348' }))).rejects.toThrow('NEXT_REDIRECT:/pick?error=taken');
    expect(revalidatePath).not.toHaveBeenCalled();
  });

  it('rejects a movie TMDB cannot find', async () => {
    vi.mocked(getMovie).mockResolvedValue(null);
    await expect(createPick(form({ tmdbId: '999' }))).rejects.toThrow('NEXT_REDIRECT:/pick?error=invalid');
    expect(submitMyPick).not.toHaveBeenCalled();
  });
});

describe('updateWatchDate', () => {
  it('saves the date, revalidates affected pages, and redirects back', async () => {
    await expect(updateWatchDate(form({ pickId: 'p1', heldOn: '2026-12-25' })))
      .rejects.toThrow('NEXT_REDIRECT:/pick?saved=date');

    expect(setWatchDate).toHaveBeenCalledWith('p1', '2026-12-25');
    expect(revalidatePath).toHaveBeenCalledWith('/');
    expect(revalidatePath).toHaveBeenCalledWith('/ratings/p1');
  });

  it('treats a blank or missing date as null', async () => {
    await expect(updateWatchDate(form({ pickId: 'p1', heldOn: '' }))).rejects.toThrow();
    expect(setWatchDate).toHaveBeenLastCalledWith('p1', null);

    await expect(updateWatchDate(form({ pickId: 'p1' }))).rejects.toThrow();
    expect(setWatchDate).toHaveBeenLastCalledWith('p1', null);
  });

  it('rejects a missing pick id without touching the database', async () => {
    await expect(updateWatchDate(form({ heldOn: '2026-12-25' }))).rejects.toThrow('NEXT_REDIRECT:/pick?error=invalid');
    expect(setWatchDate).not.toHaveBeenCalled();
    expect(revalidatePath).not.toHaveBeenCalled();
  });
});
