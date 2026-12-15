import { describe, expect, it } from 'vitest';
import { assertSafeTestUrl } from './guard';

const REAL = 'postgresql://owner:secret@ep-prod-123.us-east-2.aws.neon.tech/neondb?sslmode=require';

describe('assertSafeTestUrl', () => {
  it('refuses a missing test URL', () => {
    expect(() => assertSafeTestUrl(undefined, REAL)).toThrow('not set');
    expect(() => assertSafeTestUrl('', REAL)).toThrow('not set');
  });

  it('refuses the real database, even written differently', () => {
    expect(() => assertSafeTestUrl(REAL, REAL)).toThrow('same database');
    // pooled host, other credentials, no query string
    expect(() => assertSafeTestUrl('postgresql://x:y@ep-prod-123-pooler.us-east-2.aws.neon.tech/neondb', REAL)).toThrow('same database');
  });

  it('allows a different branch, or a different database on the same host', () => {
    expect(() => assertSafeTestUrl('postgresql://owner:secret@ep-test-456.us-east-2.aws.neon.tech/neondb', REAL)).not.toThrow();
    expect(() => assertSafeTestUrl('postgresql://owner:secret@ep-prod-123.us-east-2.aws.neon.tech/testdb', REAL)).not.toThrow();
  });
});
