// BotArena — entrypoint (Node 22, standard library only).
// The arena itself is the static page under game/; this program hands it in:
// it copies game/ and screenshots/ beside this file into the output folder
// and writes dossier.json there with the vendored make.fun library.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const root = fileURLToPath(new URL('.', import.meta.url));
const output = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's caps: at most four screenshots of 256 KiB each, a bounded
// game folder, and a dossier text budget the judge reads.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyTree(name: string): void {
  const from = join(root, name);
  if (!existsSync(from)) return;
  cpSync(from, join(output, name), { recursive: true });
}

mkdirSync(output, { recursive: true });
copyTree('game');
mkdirSync(join(output, 'screenshots'), { recursive: true });
copyTree('screenshots');

try {
  const dossier = buildDossier(output, caps);
  writeFileSync(join(output, 'dossier.json'), dossier);
  console.log('dossier.json written for BotArena');
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`dossier refused: ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
