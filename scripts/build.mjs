import * as esbuild from 'esbuild';
import { mkdirSync, copyFileSync, existsSync, statSync, rmSync } from 'fs';
import { execSync } from 'child_process';
import { fileURLToPath } from 'url';
import path from 'path';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const src = path.join(root, 'src');

const common = {
  bundle: true,
  platform: 'browser',
  target: ['chrome114'],
  logLevel: 'silent',
};

function formatSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} kB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

function formatMs(ms) {
  return ms < 10 ? `${ms.toFixed(1)} ms` : `${Math.round(ms)} ms`;
}

function padEnd(str, width) {
  return str.length >= width ? str : str + ' '.repeat(width - str.length);
}

async function buildBundle(label, options) {
  const start = performance.now();
  const result = await esbuild.build({ ...common, ...options });
  const elapsed = performance.now() - start;

  if (result.errors.length) {
    for (const error of result.errors) {
      console.error(error.text || String(error));
    }
    throw new Error(`Build failed: ${label}`);
  }

  const size = statSync(options.outfile).size;
  return { label, size, elapsed };
}

function copyStep(label) {
  return { label, note: 'copied' };
}

function logRows(rows) {
  const labelWidth = Math.max(...rows.map((row) => row.label.length));
  for (const row of rows) {
    const left = `  ${padEnd(row.label, labelWidth)}`;
    if (row.note) {
      console.log(`${left}  ${row.note}`);
      continue;
    }
    const size = padEnd(formatSize(row.size), 10);
    const time = formatMs(row.elapsed);
    console.log(`${left}  ${size}  ${time}`);
  }
}

mkdirSync(path.join(dist, 'popup'), { recursive: true });
mkdirSync(path.join(dist, 'assets'), { recursive: true });
// Old nested onboarding path; package only ships root home.html / home.js / home.css.
rmSync(path.join(dist, 'home'), { recursive: true, force: true });

const buildStart = performance.now();
const rows = [];

console.log('');
console.log('Platarium Multi Pass: build');
console.log('');

rows.push(
  await buildBundle('background.js', {
    entryPoints: [path.join(src, 'background.js')],
    outfile: path.join(dist, 'background.js'),
    format: 'esm',
    inject: [path.join(src, 'polyfills/node-buffer.js')],
  }),
);

rows.push(
  await buildBundle('popup/popup.js', {
    entryPoints: [path.join(src, 'popup', 'popup.js')],
    outfile: path.join(dist, 'popup', 'popup.js'),
    format: 'iife',
  }),
);

rows.push(
  await buildBundle('home.js', {
    entryPoints: [path.join(src, 'home', 'home.js')],
    outfile: path.join(dist, 'home.js'),
    format: 'iife',
  }),
);

rows.push(
  await buildBundle('content-bridge.js', {
    entryPoints: [path.join(src, 'content-bridge.js')],
    outfile: path.join(dist, 'content-bridge.js'),
    format: 'iife',
  }),
);

rows.push(
  await buildBundle('inpage.js', {
    entryPoints: [path.join(src, 'inpage.js')],
    outfile: path.join(dist, 'inpage.js'),
    format: 'iife',
  }),
);

logRows(rows);

const manifestPath = path.join(root, 'manifest.json');
if (existsSync(manifestPath)) {
  copyFileSync(manifestPath, path.join(dist, 'manifest.json'));
}

copyFileSync(path.join(src, 'popup', 'popup.html'), path.join(dist, 'popup', 'popup.html'));
copyFileSync(path.join(src, 'popup', 'popup.css'), path.join(dist, 'popup', 'popup.css'));
copyFileSync(path.join(src, 'home', 'home.html'), path.join(dist, 'home.html'));
copyFileSync(path.join(src, 'home', 'home.css'), path.join(dist, 'home.css'));

const srcIcon = path.join(src, 'assets', 'platarium-wallet-logo.png');
const assetsOut = path.join(dist, 'assets');
const iconScript = path.join(root, 'scripts', 'generate-icons.py');
let iconNote = 'generated';

try {
  execSync(`python3 "${iconScript}" "${srcIcon}" "${assetsOut}"`, { stdio: 'pipe' });
} catch (e) {
  console.warn(`  [warn] icon script failed, using fallback: ${e.message}`);
  copyFileSync(srcIcon, path.join(assetsOut, 'platarium-wallet-logo.png'));
  for (const size of [16, 32, 48, 128]) {
    const out = path.join(assetsOut, `icon-${size}.png`);
    const bleed = Math.ceil(size * 1.45);
    const tmp = path.join(assetsOut, `.icon-tmp-${size}.png`);
    execSync(`sips -z ${bleed} ${bleed} "${srcIcon}" --out "${tmp}"`, { stdio: 'pipe' });
    execSync(`sips --cropToHeightWidth ${size} ${size} "${tmp}" --out "${out}"`, {
      stdio: 'pipe',
    });
  }
  iconNote = 'fallback';
}

console.log('');
logRows([
  copyStep('popup/popup.html'),
  copyStep('popup/popup.css'),
  copyStep('home.html'),
  copyStep('home.css'),
  existsSync(manifestPath) ? copyStep('manifest.json') : null,
  { label: 'assets/icons', note: iconNote },
].filter(Boolean));

const totalMs = performance.now() - buildStart;
console.log('');
console.log(`Build finished in ${formatMs(totalMs)}`);
console.log(`Output directory: dist/`);
console.log('');
console.log('Chrome: Load unpacked extension from this folder only:');
console.log(`  ${dist}`);
console.log('');
