// BotArena entrypoint (Node 22, standard library only).
//
// Copies game/ and screenshots/ into the output directory and writes
// dossier.json built by the vendored make.fun library, so the dossier
// the judges read always matches the files that ship beside it.
//
// Output directory: $MAKEFUN_OUTPUT_DIR, else /output.
import { cpSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const rootDir = dirname(fileURLToPath(import.meta.url));
// A relative MAKEFUN_OUTPUT_DIR is taken from the working directory,
// so `MAKEFUN_OUTPUT_DIR=out node main.ts` works as the README shows.
const outputDir = resolve(process.env.MAKEFUN_OUTPUT_DIR || "/output");

// The bounty's dossier caps, passed through exactly as published.
const CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function main(): void {
  mkdirSync(outputDir, { recursive: true });

  // Ship the playable game and its screenshots next to the dossier.
  cpSync(join(rootDir, "game"), join(outputDir, "game"), { recursive: true });
  cpSync(join(rootDir, "screenshots"), join(outputDir, "screenshots"), {
    recursive: true,
  });

  // buildDossier reads game/ and screenshots/ under rootDir and
  // enforces every cap above; it throws rather than emit an
  // over-cap dossier, which is exactly what we want here.
  const dossier = buildDossier(rootDir, CAPS);
  writeFileSync(join(outputDir, "dossier.json"), dossier);

  console.log(
    `BotArena: wrote dossier.json (${dossier.length} bytes) to ${outputDir}`,
  );
}

main();
