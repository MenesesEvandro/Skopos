import { build } from 'esbuild';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const runtimeRoot = path.resolve(__dirname, '..');
const entryFile = path.resolve(runtimeRoot, 'src/index.ts');
const distDir = path.resolve(runtimeRoot, 'dist');

const shared = {
  entryPoints: [entryFile],
  bundle: true,
  platform: 'browser',
  target: ['es2020'],
  format: 'iife',
  globalName: 'SkoposRuntime',
  legalComments: 'none',
};

await build({
  ...shared,
  outfile: path.resolve(distDir, 'skopos.js'),
  sourcemap: true,
  minify: false,
});

await build({
  ...shared,
  outfile: path.resolve(distDir, 'skopos.min.js'),
  sourcemap: false,
  minify: true,
});

console.log('✅ Runtime bundles generated: dist/skopos.js, dist/skopos.min.js');
