// Runs before each DB test file, before its imports, so lib/db/client.ts
// connects to the test branch instead of the real database.
import { loadEnvConfig } from '@next/env';
import { assertSafeTestUrl } from './guard';

// Vitest sets NODE_ENV=test, so Next's loader reads .env.test (and .env)
const { loadedEnvFiles } = loadEnvConfig(process.cwd(), false, { info: () => {}, error: console.error });
const fromFile = (file: string, key: string) => loadedEnvFiles.find((f) => f.path === file)?.env[key];

// A shell variable overrides .env.test
const testUrl = process.env.TEST_DATABASE_URL || fromFile('.env.test', 'TEST_DATABASE_URL');
const realUrl = fromFile('.env', 'DATABASE_URL');

assertSafeTestUrl(testUrl, realUrl);
process.env.DATABASE_URL = testUrl;
