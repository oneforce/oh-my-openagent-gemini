import { defineConfig } from 'vitest/config';
import path from 'path';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    include: ['src/**/*.test.ts', 'tests/**/*.test.ts'],
    exclude: ['node_modules', 'dist', 'bridge', 'scripts'],
    testTimeout: 30000,
    hookTimeout: 10000,
  },
  resolve: {
    alias: {
      // Redirect "bun" imports to our Node.js polyfill module
      bun: path.resolve(__dirname, 'src/shims/bun-module.ts'),
    },
  },
});
