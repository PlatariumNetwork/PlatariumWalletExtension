import * as esbuild from 'esbuild';
import { mkdirSync, copyFileSync, existsSync, readFileSync, writeFileSync } from 'fs';
import { fileURLToPath } from 'url';
import path from 'path';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const src = path.join(root, 'src');

mkdirSync(path.join(dist, 'popup'), { recursive: true });

const common = {
  bundle: true,
  platform: 'browser',
  target: ['chrome114'],
  logLevel: 'info',
};

await esbuild.build({
  ...common,
  entryPoints: [path.join(src, 'background.js')],
  outfile: path.join(dist, 'background.js'),
  format: 'esm',
});

await esbuild.build({
  ...common,
  entryPoints: [path.join(src, 'popup', 'popup.js')],
  outfile: path.join(dist, 'popup', 'popup.js'),
  format: 'iife',
});

await esbuild.build({
  ...common,
  entryPoints: [path.join(src, 'content-bridge.js')],
  outfile: path.join(dist, 'content-bridge.js'),
  format: 'iife',
});

await esbuild.build({
  ...common,
  entryPoints: [path.join(src, 'inpage.js')],
  outfile: path.join(dist, 'inpage.js'),
  format: 'iife',
});

const manifestPath = path.join(root, 'manifest.json');
if (existsSync(manifestPath)) {
  copyFileSync(manifestPath, path.join(dist, 'manifest.json'));
}

copyFileSync(path.join(src, 'popup', 'popup.html'), path.join(dist, 'popup', 'popup.html'));
copyFileSync(path.join(src, 'popup', 'popup.css'), path.join(dist, 'popup', 'popup.css'));

console.log('Build OK → dist/');
