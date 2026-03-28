/**
 * Build script for the bridge entry (CLI wrapper).
 * Bundles src/cli/* into bridge/cli.cjs for direct execution.
 */
import { build } from 'esbuild';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');

await build({
  entryPoints: [path.join(root, 'src', 'cli', 'index.ts')],
  bundle: true,
  platform: 'node',
  target: 'node20',
  format: 'cjs',
  outfile: path.join(root, 'bridge', 'cli.cjs'),
  external: ['bun', '@ast-grep/napi', '@ast-grep/cli'],
  minify: false,
  sourcemap: false,
  logLevel: 'info',
  banner: {
    js: '#!/usr/bin/env node',
  },
}).catch((err) => {
  console.error('Failed to build CLI bridge:', err);
  process.exit(1);
});

console.log('✅ bridge/cli.cjs built successfully');
