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
    include: ['tests/**/*.test.ts'],
    coverage: {
      provider: 'v8',
      include: ['lib/**', 'app/**/actions.ts', 'components/**'],
      // Wiring and one-off scripts with no logic of their own
      exclude: ['lib/auth/**', 'lib/db/**', 'lib/utils/**'],
    },
  },
});
