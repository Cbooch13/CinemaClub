import { defineConfig } from 'vitest/config';
import { fileURLToPath } from 'node:url';

// .mts (not .ts): package.json has no "type": "module", so Vite would compile a
// plain vitest.config.ts to CommonJS and require() it. .mts is always loaded as ESM.

// `server-only` throws when imported outside a Server Component, so swap in an empty module
const serverOnlyStub = fileURLToPath(new URL('./tests/stubs/server-only.ts', import.meta.url));

export default defineConfig({
  resolve: {
    tsconfigPaths: true, // resolves '@/…' imports from tsconfig.json (built into Vite 8)
    alias: { 'server-only': serverOnlyStub },
  },
  test: {
    environment: 'node',
    projects: [
      {
        // Fast, offline tests: everything except the database suite
        extends: true,
        test: { name: 'unit', include: ['tests/lib/**/*.test.ts', 'tests/actions/**/*.test.ts'] },
      },
      {
        // lib/dal.ts against the Neon test branch (see .env.test.example)
        extends: true,
        test: {
          name: 'db',
          include: ['tests/db/**/*.test.ts'],
          setupFiles: ['tests/db/setup.ts'],
          fileParallelism: false, // every file shares one database
          testTimeout: 30_000, // the first query may have to wake a suspended compute
          hookTimeout: 30_000,
        },
      },
    ],
    coverage: {
      provider: 'v8',
      include: ['lib/**', 'app/**/actions.ts', 'components/**'],
      // Wiring and one-off scripts with no logic of their own
      exclude: ['lib/auth/**', 'lib/db/**', 'lib/utils/**'],
    },
  },
});
