import { describe, expect, it } from 'vitest';
import { posterUrl } from '@/lib/tmdb-poster';

describe('posterUrl', () => {
  it('returns null without a path', () => {
    expect(posterUrl(null)).toBeNull();
    expect(posterUrl(undefined)).toBeNull();
    expect(posterUrl('')).toBeNull();
  });

  it('defaults to w342', () => {
    expect(posterUrl('/abc.jpg')).toBe('https://image.tmdb.org/t/p/w342/abc.jpg');
  });

  it('uses the requested size', () => {
    expect(posterUrl('/abc.jpg', 'w92')).toBe('https://image.tmdb.org/t/p/w92/abc.jpg');
  });
});
