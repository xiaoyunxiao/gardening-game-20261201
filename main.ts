// Moonlight Garden — hand-in program (Node 22, standard library only).
// Copies game/ and screenshots/ from beside this file to /output and writes
// /output/dossier.json, the summary the judge reads, with the vendored
// make.fun library. Run it locally with:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The scorer's caps: game/ at most 993 entries and 48 MiB, screenshots at
// most 4 files of 256 KiB, dossier text at most 160 KiB.
const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log(`dossier written to ${join(out, 'dossier.json')}`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  console.error(listProblems(out));
  process.exitCode = 1;
}

// Walk game/ and screenshots/ and name every file that breaks a cap, so a
// local run shows all of them instead of only the first one buildDossier met.
function listProblems(dir) {
  const problems = [];
  const gameDir = join(dir, 'game');
  let entries = 0;
  let bytes = 0;
  const walk = (path, rel) => {
    for (const entry of readdirSync(path, { withFileTypes: true })) {
      entries += 1;
      const child = join(path, entry.name);
      const childRel = rel === '' ? entry.name : `${rel}/${entry.name}`;
      if (Buffer.byteLength(childRel) > 1000) problems.push(`game/${childRel}: path over 1000 bytes`);
      if (entry.isDirectory()) walk(child, childRel);
      else if (entry.isFile()) bytes += lstatSync(child).size;
      else problems.push(`game/${childRel}: not a plain file`);
    }
  };
  try {
    walk(gameDir, '');
  } catch {
    problems.push('game/ is missing or not a directory');
  }
  if (entries > 993) problems.push(`game/ has ${entries} entries (max 993)`);
  if (bytes > 50331648) problems.push(`game/ files come to ${bytes} bytes (max 50331648)`);
  if (!existsSync(join(gameDir, 'index.html'))) problems.push('game/index.html is missing');
  const shotsDir = join(dir, 'screenshots');
  try {
    const shots = readdirSync(shotsDir, { withFileTypes: true })
      .filter((e) => e.isFile() && !e.name.startsWith('.'))
      .map((e) => e.name)
      .sort();
    if (shots.length === 0) problems.push('screenshots/ holds no image');
    if (shots.length > 4) problems.push(`screenshots/ has ${shots.length} files (max 4)`);
    for (const name of shots) {
      if (lstatSync(join(shotsDir, name)).size > 262144) problems.push(`screenshots/${name} is over 256 KiB`);
    }
  } catch {
    problems.push('screenshots/ is missing or not a directory');
  }
  return problems.length === 0 ? '(no further problems found)' : problems.map((p) => `  ${p}`).join('\n');
}
