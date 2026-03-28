/**
 * Build script for the MCP server bridge.
 * Bundles src/mcp/* into bridge/mcp-server.cjs for Gemini CLI.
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
  entryPoints: [path.join(root, 'src', 'mcp', 'mcp-entry.ts')],
  bundle: true,
  platform: 'node',
  target: 'node20',
  format: 'cjs',
  outfile: path.join(root, 'bridge', 'mcp-server.cjs'),
  alias: {
    'bun': path.join(root, 'src', 'shims', 'bun-module.ts'),
  },
  external: [...externalDependencies],
  minify: false,
  sourcemap: false,
  logLevel: 'info',
}).catch((err) => {
  console.error('Failed to build MCP server:', err);
  process.exit(1);
});

console.log('✅ bridge/mcp-server.cjs built successfully');
