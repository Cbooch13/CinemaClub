// Identify a database by host + name, ignoring credentials, query params and the pooler suffix
function identity(url: string) {
  const u = new URL(url);
  return `${u.hostname.replace('-pooler', '')}${u.pathname}`;
}

// Throws unless testUrl is set and points at a different database than realUrl.
// These tests wipe tables, so they must never run against the real database.
export function assertSafeTestUrl(testUrl: string | undefined, realUrl: string | undefined): asserts testUrl is string {
  if (!testUrl) {
    throw new Error('TEST_DATABASE_URL is not set. Copy .env.test.example to .env.test and follow the steps in it.');
  }
  if (realUrl && identity(testUrl) === identity(realUrl)) {
    throw new Error('TEST_DATABASE_URL points at the same database as DATABASE_URL. Use a separate Neon test branch.');
  }
}
