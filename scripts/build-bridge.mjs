/**
 * Build script for the bridge entry (CLI wrapper).
 * Bundles src/cli/* into bridge/cli.cjs for direct execution.
 */
import { build } from 'esbuild';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
const externalDependencies = Object.keys(pkg.dependencies || {});

await build({
  entryPoints: [path.join(root, 'src', 'cli', 'index.ts')],
  bundle: true,
  platform: 'node',
  target: 'node20',
  format: 'cjs',
  outfile: path.join(root, 'bridge', 'cli.cjs'),
  alias: {
    'bun': path.join(root, 'src', 'shims', 'bun-module.ts'),
  },
  external: [...externalDependencies],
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
