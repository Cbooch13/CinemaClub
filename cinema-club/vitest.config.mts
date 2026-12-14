import { defineConfig } from 'vitest/config';

// .mts (not .ts): package.json has no "type": "module", so Vite would compile a
// plain vitest.config.ts to CommonJS and require() it. .mts is always loaded as ESM.
export default defineConfig({
  resolve: {
    tsconfigPaths: true, // resolves '@/…' imports from tsconfig.json (built into Vite 8)
  },
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
  },
});
