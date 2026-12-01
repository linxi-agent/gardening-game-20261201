// Sunpatch Garden hand-in program.
// Copies the static game and its screenshots to the output folder, then
// writes the dossier the scorer rebuilds and compares byte for byte.
import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');

const dossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyEntryFolder(name: string): void {
  cpSync(join(repoRoot, name), join(outputDir, name), { recursive: true });
}

mkdirSync(outputDir, { recursive: true });
copyEntryFolder('game');
copyEntryFolder('screenshots');

const dossierBytes = buildDossier(outputDir, dossierCaps);
writeFileSync(join(outputDir, 'dossier.json'), dossierBytes);
console.log(`sunpatch: wrote game, screenshots and dossier (${dossierBytes.length} bytes) to ${outputDir}`);
