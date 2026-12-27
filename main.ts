import { copyFileSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { buildDossier } from './vendor/makefun-game.ts';

const outputRoot = resolve(process.env.MAKEFUN_OUTPUT_DIR || '/output');
const sourceRoot = import.meta.dirname;
const images = readdirSync(resolve(sourceRoot, 'screenshots'));
if (images.length < 3 || images.length > 4) {
  throw new Error('Expected three or four captured replay frames.');
}
// Copy regular project files explicitly. Node 22's recursive copy failed
// on a Windows build host. Never follow links outside the game tree.
function copyTree(origin: string, destination: string) {
  mkdirSync(destination, { recursive: true });
  for (const item of readdirSync(origin, { withFileTypes: true })) {
    const from = resolve(origin, item.name);
    const to = resolve(destination, item.name);
    if (item.isDirectory()) copyTree(from, to);
    else if (item.isFile()) copyFileSync(from, to);
    else throw new Error('Only regular game files and directories are supported');
  }
}
for (const folder of ['game', 'screenshots']) {
  const origin = resolve(sourceRoot, folder);
  const destination = resolve(outputRoot, folder);
  copyTree(origin, destination);
}
const dossierBytes = buildDossier(outputRoot, {
  screenshots: { max_bytes: 256 * 1024, max: 4 },
  game_max_files: 993,
  game_path_max_bytes: 1000,
  game_max_bytes: 48 * 1024 * 1024,
  text_max_bytes: 160 * 1024
});
if (dossierBytes.byteLength > 1572864) throw new Error('Dossier exceeds the kit limit');
writeFileSync(resolve(outputRoot, 'dossier.json'), dossierBytes);
