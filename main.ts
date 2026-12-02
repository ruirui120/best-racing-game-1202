import { cpSync, mkdirSync, realpathSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, type DossierCaps } from './vendor/makefun-game.ts';

const source = fileURLToPath(new URL('.', import.meta.url));
const output = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');
mkdirSync(output, { recursive: true });
if (realpathSync(output) === realpathSync(source)) throw new Error('Choose an output directory separate from the source.');

for (const directory of ['game', 'screenshots']) {
  cpSync(join(source, directory), join(output, directory), { recursive: true });
}
const limits: DossierCaps = {
  text_max_bytes: 163840,
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
  screenshots: { max: 4, max_bytes: 262144 },
};
const dossier = buildDossier(output, limits);
writeFileSync(join(output, 'dossier.json'), dossier);
