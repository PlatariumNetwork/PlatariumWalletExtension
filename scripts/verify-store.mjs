/**
 * Store package checks for Platarium Multi Pass 1.0.9.
 * Usage: node scripts/verify-store.mjs
 */
import { createHash } from 'crypto';
import { existsSync, readFileSync, statSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { execSync } from 'child_process';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const zipPath = path.join(root, 'store-listing', 'platarium-multi-pass-1.0.9.zip');
const imagesDir = path.join(root, 'store-listing', 'images');
const expectedId = 'dohmlmallfencbdfcmnlibjlbggiaedk';

const rows = [];
function check(name, ok, detail) {
  rows.push({ name, ok, detail });
  console.log(`${ok ? 'OK' : 'FAIL'}  ${name}: ${detail}`);
}

function chromeIdFromKey(keyB64) {
  const der = Buffer.from(keyB64, 'base64');
  const digest = createHash('sha256').update(der).digest().subarray(0, 16);
  return [...digest].map((b) => String.fromCharCode(97 + (b >> 4)) + String.fromCharCode(97 + (b & 15))).join('');
}

function jpegSize(buf) {
  let i = 2;
  while (i < buf.length) {
    if (buf[i] !== 0xff) break;
    const marker = buf[i + 1];
    i += 2;
    if (marker === 0xd8 || marker === 0xd9) continue;
    if (marker === 0xc0 || marker === 0xc2) {
      // i points at segment length; height then width follow the precision byte.
      return { h: buf.readUInt16BE(i + 3), w: buf.readUInt16BE(i + 5) };
    }
    const len = buf.readUInt16BE(i);
    i += len;
  }
  return null;
}

function pngSize(buf) {
  if (buf.subarray(0, 8).toString('binary') !== '\x89PNG\r\n\x1a\n') return null;
  return { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) };
}

const srcManifest = JSON.parse(readFileSync(path.join(root, 'manifest.json'), 'utf8'));
check('Source version', srcManifest.version === '1.0.9', srcManifest.version);
check('Source key present', Boolean(srcManifest.key), srcManifest.key ? `${srcManifest.key.slice(0, 24)}…` : 'missing');
const id = chromeIdFromKey(srcManifest.key);
check('Extension id from key', id === expectedId, id);

check('Store ZIP exists', existsSync(zipPath), zipPath);
if (existsSync(zipPath)) {
  const listing = execSync(`unzip -Z1 "${zipPath}"`, { encoding: 'utf8' }).split('\n').filter(Boolean);
  const banned = listing.filter((n) => /node_modules|^src\/|\.pem$|\.git|DS_Store|^home\//i.test(n));
  check('ZIP has no source/pem/stale home/', banned.length === 0, banned.length ? banned.join(', ') : 'clean');
  const need = ['manifest.json', 'background.js', 'popup/popup.html', 'popup/popup.js', 'inpage.js', 'content-bridge.js', 'home.html', 'home.js'];
  const missing = need.filter((n) => !listing.includes(n));
  check('ZIP required files', missing.length === 0, missing.length ? missing.join(', ') : need.join(', '));
  const zipManifest = JSON.parse(execSync(`unzip -p "${zipPath}" manifest.json`, { encoding: 'utf8' }));
  check('ZIP version 1.0.9', zipManifest.version === '1.0.9', zipManifest.version);
  check('ZIP has no key field', !('key' in zipManifest), 'key' in zipManifest ? 'present (strip before upload)' : 'stripped');
  check('ZIP name matches source', zipManifest.name === srcManifest.name, zipManifest.name);
  const sizeKb = Math.round(statSync(zipPath).size / 1024);
  check('ZIP size under  CWS soft limit', sizeKb < 20000, `${sizeKb} KiB`);
}

const shots = [
  ['screenshot-1-balance-1280x800.jpg', 1280, 800, 'jpeg'],
  ['screenshot-2-send-1280x800.jpg', 1280, 800, 'jpeg'],
  ['screenshot-3-receive-1280x800.jpg', 1280, 800, 'jpeg'],
  ['screenshot-4-deals-1280x800.jpg', 1280, 800, 'jpeg'],
  ['screenshot-5-unlock-1280x800.jpg', 1280, 800, 'jpeg'],
  ['small-promo-440x280.jpg', 440, 280, 'jpeg'],
  ['marquee-1400x560.jpg', 1400, 560, 'jpeg'],
  ['store-icon-128.png', 128, 128, 'png'],
];
for (const [name, w, h, kind] of shots) {
  const file = path.join(imagesDir, name);
  if (!existsSync(file)) {
    check(name, false, 'missing');
    continue;
  }
  const buf = readFileSync(file);
  const size = kind === 'png' ? pngSize(buf) : jpegSize(buf);
  const ok = Boolean(size && size.w === w && size.h === h);
  check(name, ok, size ? `${size.w}×${size.h}` : 'unreadable');
}

const iconDist = path.join(root, 'dist', 'assets', 'icon-128.png');
const iconStore = path.join(imagesDir, 'store-icon-128.png');
if (existsSync(iconDist) && existsSync(iconStore)) {
  const a = createHash('sha256').update(readFileSync(iconDist)).digest('hex');
  const b = createHash('sha256').update(readFileSync(iconStore)).digest('hex');
  check('Store icon == dist icon-128', a === b, a === b ? 'match' : 'differ');
}

const failed = rows.filter((r) => !r.ok);
console.log('');
console.log(failed.length ? `Store verify failed (${failed.length}).` : 'Store verify passed.');
console.log(`Published id: https://chromewebstore.google.com/detail/platarium-multi-pass/${expectedId}`);
process.exit(failed.length ? 1 : 0);
