/**
 * Build a Chrome Web Store ZIP: same files as dist/, without the local `key`
 * field (CWS assigns the published id; local key stays in dist for unpacked loads).
 */
import { execSync } from 'child_process';
import { copyFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const staging = path.join(root, 'store-listing', '.package-staging');
const outZip = path.join(root, 'store-listing', 'platarium-multi-pass-1.0.9.zip');

execSync('npm run build', { cwd: root, stdio: 'inherit' });

rmSync(staging, { recursive: true, force: true });
mkdirSync(staging, { recursive: true });
execSync(`cp -R "${dist}/." "${staging}/"`);
rmSync(path.join(staging, 'home'), { recursive: true, force: true });

const manifestPath = path.join(staging, 'manifest.json');
const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
if (manifest.version !== '1.0.9') {
  throw new Error(`Expected manifest version 1.0.9, got ${manifest.version}`);
}
delete manifest.key;
writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);

rmSync(outZip, { force: true });
execSync(`zip -r -q "${outZip}" .`, { cwd: staging, stdio: 'inherit' });
rmSync(staging, { recursive: true, force: true });

const iconSrc = path.join(dist, 'assets', 'icon-128.png');
const iconDst = path.join(root, 'store-listing', 'images', 'store-icon-128.png');
copyFileSync(iconSrc, iconDst);

console.log(`Wrote ${outZip}`);
console.log('Store icon synced from dist/assets/icon-128.png');
