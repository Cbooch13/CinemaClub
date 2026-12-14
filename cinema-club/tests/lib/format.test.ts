import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { formatScore, scoreClass, getDateString, describeHeldOn } from '@/lib/format';

describe('formatScore', () => {
  it('always shows two decimals', () => {
    expect(formatScore(7)).toBe('7.00');
    expect(formatScore(8.456)).toBe('8.46');
    expect(formatScore(8.455)).toBe('8.46');
    expect(formatScore(8.454)).toBe('8.45');
  });
});

describe('scoreClass', () => {
  it.each([
    [9, 'text-bone'],
    [8.5, 'text-bone'],
    [8.49, 'text-bone-dim'],
    [6.5, 'text-bone-dim'],
    [6.49, 'text-score-mid'],
    [5, 'text-score-mid'],
    [4.99, 'text-accent'],
  ])('%s → %s', (score, cls) => {
    expect(scoreClass(score)).toBe(cls);
  });
});

describe('getDateString (Eastern time)', () => {
  it('is still the previous day in Eastern after UTC midnight (winter, UTC-5)', () => {
    expect(getDateString(new Date('2026-03-01T03:00:00Z'))).toBe('2026-02-28');
    expect(getDateString(new Date('2026-03-01T05:00:00Z'))).toBe('2026-03-01');
  });

  it('accounts for daylight saving (summer, UTC-4)', () => {
    expect(getDateString(new Date('2026-07-05T03:59:00Z'))).toBe('2026-07-04');
    expect(getDateString(new Date('2026-07-05T04:00:00Z'))).toBe('2026-07-05');
  });
});

describe('describeHeldOn', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-14T15:00:00Z')); // 10am Eastern on 2026-12-14
  });
  afterEach(() => vi.useRealTimers());

  it('handles a missing date', () => {
    expect(describeHeldOn(null)).toBe('Not yet watched');
  });

  it('shows past dates and today as-is', () => {
    expect(describeHeldOn('2026-12-01')).toBe('2026-12-01');
    expect(describeHeldOn('2026-12-14')).toBe('2026-12-14');
  });

  it('marks future dates as scheduled', () => {
    expect(describeHeldOn('2026-12-15')).toBe('Scheduled 2026-12-15');
  });
});
