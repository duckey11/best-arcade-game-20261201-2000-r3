// Build the entry output: copy game/ + screenshots/ into the output dir and
// write dossier.json with the kit's buildDossier. Written from scratch.
// Usage: node main.ts            (writes to /output, or MAKEFUN_OUTPUT_DIR)
//        MAKEFUN_OUTPUT_DIR=out1 node main.ts
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoDir = dirname(fileURLToPath(import.meta.url));
const outDir = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');

// Clear the output dir's contents, never the dir itself (the grader owns it).
mkdirSync(outDir, { recursive: true });
for (const entry of readdirSync(outDir)) {
  rmSync(join(outDir, entry), { recursive: true, force: true });
}

for (const sub of ['game', 'screenshots']) {
  const src = join(repoDir, sub);
  if (!existsSync(src)) throw new Error(`missing ${sub}/ in repo root ${repoDir}`);
  cpSync(src, join(outDir, sub), { recursive: true });
}

const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
});
writeFileSync(join(outDir, 'dossier.json'), dossier);
console.log(`wrote ${join(outDir, 'dossier.json')} (${dossier.length} bytes)`);
