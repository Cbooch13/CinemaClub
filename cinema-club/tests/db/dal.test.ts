import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { setUser } from './auth-mock';
import { resetDb, makeUser, makePick, makeRating, readPick, readRating } from './helpers';

vi.mock('@/lib/auth/server', () => import('./auth-mock').then((m) => m.authMock));
// The real redirect() throws to stop execution; mimic that so the URL can be asserted
vi.mock('next/navigation', () => ({
  redirect: (url: string) => {
    throw new Error(`NEXT_REDIRECT:${url}`);
  },
}));

import * as dal from '@/lib/dal';

// "Today" in Eastern time for every test
const TODAY = '2026-06-15';
const PAST = '2026-06-01';
const YESTERDAY = '2026-06-14';
const FUTURE = '2026-07-01';

const ALIEN = { tmdbId: 348, title: 'Alien', year: 1979, director: 'Ridley Scott', posterPath: '/alien.jpg' };
const BLADE_RUNNER = { tmdbId: 78, title: 'Blade Runner', year: 1982, director: 'Ridley Scott', posterPath: '/br.jpg' };

type User = Awaited<ReturnType<typeof makeUser>>;

beforeAll(() => {
  // Fake only Date: the Neon HTTP driver still needs real timers
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(`${TODAY}T16:00:00Z`)); // noon Eastern
});
afterAll(() => vi.useRealTimers());

beforeEach(async () => {
  await resetDb();
  setUser(null);
});

describe('getCurrentRound', () => {
  let tyler: User, sanjay: User;
  beforeEach(async () => {
    tyler = await makeUser('Tyler');
    sanjay = await makeUser('Sanjay');
    setUser(tyler);
  });

  it('starts at round 1 when there are no picks', async () => {
    expect(await dal.getCurrentRound()).toBe(1);
  });

  it('stays on the round while a member has not picked', async () => {
    await makePick({ chosenBy: tyler.id, roundNumber: 1, heldOn: PAST });
    expect(await dal.getCurrentRound()).toBe(1);
  });

  it.each([
    ['has no date', null],
    ['is scheduled for later', FUTURE],
    ['is being watched today', TODAY],
  ])('stays on the round while a pick %s', async (_label, heldOn) => {
    await makePick({ chosenBy: tyler.id, roundNumber: 1, heldOn: PAST });
    await makePick({ chosenBy: sanjay.id, roundNumber: 1, heldOn });
    expect(await dal.getCurrentRound()).toBe(1);
  });

  it('moves on once every member’s pick has been watched', async () => {
    await makePick({ chosenBy: tyler.id, roundNumber: 1, heldOn: PAST });
    await makePick({ chosenBy: sanjay.id, roundNumber: 1, heldOn: YESTERDAY });
    expect(await dal.getCurrentRound()).toBe(2);
  });

  it('returns -1 when signed out', async () => {
    setUser(null);
    expect(await dal.getCurrentRound()).toBe(-1);
  });
});

describe('submitMyPick', () => {
  let tyler: User, sanjay: User;
  beforeEach(async () => {
    tyler = await makeUser('Tyler');
    sanjay = await makeUser('Sanjay');
    setUser(tyler);
  });

  it('saves the pick in the current round and returns its id', async () => {
    const id = await dal.submitMyPick(ALIEN, FUTURE);

    expect(id).toEqual(expect.any(String));
    expect(await readPick(id!)).toMatchObject({ ...ALIEN, chosenBy: tyler.id, roundNumber: 1, heldOn: FUTURE });
  });

  it('will not replace a pick you already made this round', async () => {
    const id = await dal.submitMyPick(ALIEN, null);

    expect(await dal.submitMyPick(BLADE_RUNNER, FUTURE)).toBeNull();
    expect(await readPick(id!)).toMatchObject({ title: 'Alien', heldOn: null });
  });

  it('fills in a placeholder pick that has no title yet', async () => {
    const placeholder = await makePick({ chosenBy: tyler.id, roundNumber: 1, title: null });

    expect(await dal.submitMyPick(ALIEN, FUTURE)).toBe(placeholder.id);
    expect(await readPick(placeholder.id)).toMatchObject({ title: 'Alien', heldOn: FUTURE });
  });

  // Records current behaviour: tmdb_id is unique across all rounds, so a movie can only ever be picked once
  it('throws when the movie was already picked by someone', async () => {
    await makePick({ chosenBy: sanjay.id, roundNumber: 1, tmdbId: ALIEN.tmdbId });
    await expect(dal.submitMyPick(ALIEN, null)).rejects.toThrow();
  });

  it('redirects to sign-in when signed out', async () => {
    setUser(null);
    await expect(dal.submitMyPick(ALIEN, null)).rejects.toThrow('NEXT_REDIRECT:/auth/sign-in');
  });
});

describe('setWatchDate', () => {
  let tyler: User, sanjay: User;
  beforeEach(async () => {
    tyler = await makeUser('Tyler');
    sanjay = await makeUser('Sanjay');
  });

  it('lets the owner set and clear the date', async () => {
    setUser(tyler);
    const pick = await makePick({ chosenBy: tyler.id, roundNumber: 1 });

    await dal.setWatchDate(pick.id, FUTURE);
    expect((await readPick(pick.id)).heldOn).toBe(FUTURE);

    await dal.setWatchDate(pick.id, null);
    expect((await readPick(pick.id)).heldOn).toBeNull();
  });

  it('ignores changes from another member', async () => {
    const pick = await makePick({ chosenBy: tyler.id, roundNumber: 1, heldOn: PAST });

    setUser(sanjay);
    await dal.setWatchDate(pick.id, FUTURE);

    expect((await readPick(pick.id)).heldOn).toBe(PAST);
  });

  it('redirects to sign-in when signed out', async () => {
    await expect(dal.setWatchDate(crypto.randomUUID(), null)).rejects.toThrow('NEXT_REDIRECT:/auth/sign-in');
  });
});

describe('current round views', () => {
  let tyler: User, sanjay: User;
  beforeEach(async () => {
    tyler = await makeUser('Tyler');
    sanjay = await makeUser('Sanjay');
    await makeUser('Nate');
    setUser(tyler);
    // Round 1 is fully watched by all three members, so round 2 is current
    for (const u of await dal.getMembers()) await makePick({ chosenBy: u.id, roundNumber: 1, heldOn: PAST });
  });

  it('getCurrentRoundBoard shows only this round, dated picks first, with fallbacks', async () => {
    const undated = await makePick({ chosenBy: tyler.id, roundNumber: 2, title: 'Undated' });
    const dated = await makePick({ chosenBy: sanjay.id, roundNumber: 2, title: 'Dated', heldOn: FUTURE });

    const board = await dal.getCurrentRoundBoard();

    expect(board.map((r) => r.id)).toEqual([dated.id, undated.id]);
    expect(board[0]).toMatchObject({ chosenBy: 'Sanjay', director: 'Unknown', year: 'Unknown', heldOn: FUTURE });
    expect(board[1]).toMatchObject({ chosenBy: 'Tyler', heldOn: 'No date yet' });
  });

  it('getRemainingRoundMembers lists everyone when nobody has picked', async () => {
    const names = (await dal.getRemainingRoundMembers()).map((m) => m.name);
    expect(names.sort()).toEqual(['Nate', 'Sanjay', 'Tyler']);
  });

  it('getRemainingRoundMembers leaves out members who have picked', async () => {
    await makePick({ chosenBy: sanjay.id, roundNumber: 2 });
    const names = (await dal.getRemainingRoundMembers()).map((m) => m.name);
    expect(names.sort()).toEqual(['Nate', 'Tyler']);
  });

  it('getMyPick returns only my pick for the current round', async () => {
    expect(await dal.getMyPick()).toBeNull(); // only a round-1 pick so far

    const mine = await makePick({ chosenBy: tyler.id, roundNumber: 2 });
    await makePick({ chosenBy: sanjay.id, roundNumber: 2 });
    expect((await dal.getMyPick())?.id).toBe(mine.id);
  });
});

describe('getNextPick', () => {
  let tyler: User, sanjay: User;
  beforeEach(async () => {
    tyler = await makeUser('Tyler');
    sanjay = await makeUser('Sanjay');
    setUser(tyler);
  });

  it('returns the earliest-created pick that is undated or upcoming', async () => {
    await makePick({ chosenBy: tyler.id, roundNumber: 1, title: 'Watched', heldOn: PAST, createdAt: new Date('2026-01-01') });
    await makePick({ chosenBy: sanjay.id, roundNumber: 1, title: 'Upcoming', heldOn: FUTURE, createdAt: new Date('2026-03-01') });
    await makePick({ chosenBy: tyler.id, roundNumber: 2, title: 'Undated', createdAt: new Date('2026-02-01') });

    const [next] = await dal.getNextPick();
    expect(next).toMatchObject({ title: 'Undated', chosenBy: 'Tyler', heldOn: 'No date yet' });
  });

  it('counts a movie being watched today as next', async () => {
    await makePick({ chosenBy: tyler.id, roundNumber: 1, title: 'Tonight', heldOn: TODAY });
    expect((await dal.getNextPick())[0]?.title).toBe('Tonight');
  });

  it('returns [] when everything has been watched', async () => {
    await makePick({ chosenBy: tyler.id, roundNumber: 1, heldOn: PAST });
    expect(await dal.getNextPick()).toEqual([]);
  });
});

describe('ratings', () => {
  let tyler: User, sanjay: User;
  let alien: { id: string }, heat: { id: string };
  beforeEach(async () => {
    tyler = await makeUser('Tyler');
    sanjay = await makeUser('Sanjay');
    setUser(tyler);
    alien = await makePick({ chosenBy: tyler.id, roundNumber: 1, title: 'Alien', heldOn: PAST });
    heat = await makePick({ chosenBy: sanjay.id, roundNumber: 2, title: 'Heat' });
    await makeRating({ userId: tyler.id, pickId: alien.id, score: '8.5', review: 'Great' });
    await makeRating({ userId: sanjay.id, pickId: alien.id, score: '6' });
  });

  it('getRatingsMatrix(0) groups every pick with its ratings', async () => {
    const matrix = await dal.getRatingsMatrix(0);

    expect(matrix.size).toBe(2);
    expect(matrix.get(alien.id)).toMatchObject({ title: 'Alien', chosenBy: 'Tyler', roundNumber: 1 });
    expect(matrix.get(alien.id)!.ratings).toEqual(expect.arrayContaining([
      { ratedBy: 'Tyler', score: '8.50' },
      { ratedBy: 'Sanjay', score: '6.00' },
    ]));
    expect(matrix.get(heat.id)!.ratings).toEqual([]);
  });

  it('getRatingsMatrix(n) filters to one round', async () => {
    expect([...(await dal.getRatingsMatrix(2)).keys()]).toEqual([heat.id]);
  });

  it('getPickById lists every member, with nulls for anyone who has not rated', async () => {
    const details = await dal.getPickById(alien.id);

    expect(details).toMatchObject({ title: 'Alien', chosenBy: 'Tyler', chosenById: tyler.id, roundNumber: 1 });
    expect(details!.ratings).toEqual(expect.arrayContaining([
      { id: tyler.id, name: 'Tyler', score: '8.50', review: 'Great', updatedAt: expect.any(Date) },
      { id: sanjay.id, name: 'Sanjay', score: '6.00', review: null, updatedAt: expect.any(Date) },
    ]));

    const unrated = await dal.getPickById(heat.id);
    expect(unrated!.ratings.every((r) => r.score === null && r.review === null && r.updatedAt === null)).toBe(true);
  });

  it('getPickById returns null for unknown or malformed ids', async () => {
    expect(await dal.getPickById(crypto.randomUUID())).toBeNull();
    expect(await dal.getPickById('not-a-uuid')).toBeNull();
  });

  it('getRandomReviews returns at most 3, all with written reviews', async () => {
    const fargo = await makePick({ chosenBy: tyler.id, roundNumber: 2, title: 'Fargo' });
    await makeRating({ userId: tyler.id, pickId: heat.id, score: '7', review: 'Tense' });
    await makeRating({ userId: sanjay.id, pickId: heat.id, score: '9', review: 'Classic' });
    await makeRating({ userId: sanjay.id, pickId: fargo.id, score: '5', review: 'Fine' });

    const reviews = await dal.getRandomReviews();

    expect(reviews).toHaveLength(3);
    expect(reviews.every((r) => typeof r.review === 'string' && r.review.length > 0)).toBe(true);
  });
});

describe('submitMyRating', () => {
  let tyler: User;
  let alien: { id: string };
  beforeEach(async () => {
    tyler = await makeUser('Tyler');
    setUser(tyler);
    alien = await makePick({ chosenBy: tyler.id, roundNumber: 1, title: 'Alien', heldOn: PAST });
  });

  it('saves a first rating', async () => {
    expect(await dal.submitMyRating(alien.id, '7.50', 'Tense')).toBe(true);
    expect(await readRating(alien.id, tyler.id)).toMatchObject({ score: '7.50', review: 'Tense' });
  });

  it('updates the same rating when the score or review changes', async () => {
    await dal.submitMyRating(alien.id, '7.50', 'Tense');

    const editedAt = new Date('2026-06-16T12:00:00Z');
    vi.setSystemTime(editedAt);
    try {
      await dal.submitMyRating(alien.id, '9.00', 'Even better the second time');
    } finally {
      vi.setSystemTime(new Date(`${TODAY}T16:00:00Z`));
    }

    expect(await readRating(alien.id, tyler.id)).toMatchObject({
      score: '9.00', review: 'Even better the second time', updatedAt: editedAt,
    });
  });

  it('leaves updatedAt alone when nothing changed', async () => {
    await dal.submitMyRating(alien.id, '7.50', 'Tense');
    const before = (await readRating(alien.id, tyler.id)).updatedAt;

    vi.setSystemTime(new Date('2026-06-16T12:00:00Z'));
    try {
      await dal.submitMyRating(alien.id, '7.50', 'Tense');
    } finally {
      vi.setSystemTime(new Date(`${TODAY}T16:00:00Z`));
    }

    expect((await readRating(alien.id, tyler.id)).updatedAt).toEqual(before);
  });

  it('treats clearing the review as a change', async () => {
    await dal.submitMyRating(alien.id, '7.50', 'Tense');
    await dal.submitMyRating(alien.id, '7.50', null);
    expect((await readRating(alien.id, tyler.id)).review).toBeNull();
  });

  it('returns false and saves nothing for unknown or malformed pick ids', async () => {
    expect(await dal.submitMyRating(crypto.randomUUID(), '7.50', null)).toBe(false);
    expect(await dal.submitMyRating('not-a-uuid', '7.50', null)).toBe(false);
    expect(await dal.getRatingsMatrix(0)).toSatisfy((m: Map<string, { ratings: unknown[] }>) =>
      [...m.values()].every((p) => p.ratings.length === 0));
  });

  // The action validates first; this checks the database's own 0–10 rule backs it up
  it('is rejected by the database for scores outside 0–10', async () => {
    await expect(dal.submitMyRating(alien.id, '10.50', null)).rejects.toThrow();
    await expect(dal.submitMyRating(alien.id, '-1.00', null)).rejects.toThrow();
  });

  it('redirects to sign-in when signed out', async () => {
    setUser(null);
    await expect(dal.submitMyRating(alien.id, '7.50', null)).rejects.toThrow('NEXT_REDIRECT:/auth/sign-in');
  });
});

describe('when signed out', () => {
  it('every getter returns an empty value', async () => {
    expect(await dal.getPicks()).toEqual([]);
    expect(await dal.getMembers()).toEqual([]);
    expect(await dal.getRatingsMatrix(0)).toEqual(new Map());
    expect(await dal.getCurrentRoundPicks()).toEqual([]);
    expect(await dal.getCurrentRoundBoard()).toEqual([]);
    expect(await dal.getRemainingRoundMembers()).toEqual([]);
    expect(await dal.getNextPick()).toEqual([]);
    expect(await dal.getRandomReviews()).toEqual([]);
    expect(await dal.getPickById(crypto.randomUUID())).toBeNull();
    expect(await dal.getMyPick()).toBeNull();
  });
});
