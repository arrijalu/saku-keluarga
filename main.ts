// Entry point: Saku Keluarga's site lives in app/ as plain static files.
// This program verifies the site is there, copies app/ and screenshots/ to the
// output directory, and writes dossier.json (the manifest the judge reads).

import { cpSync, existsSync, mkdirSync, statSync, writeFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const root = fileURLToPath(new URL('.', import.meta.url));
const site = join(root, 'app');
const indexFile = join(site, 'index.html');

if (!existsSync(indexFile)) {
  throw new Error(`Saku Keluarga: app/index.html tidak ditemukan di ${site}. Jalankan dari akar repositori.`);
}

const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
mkdirSync(out, { recursive: true });

cpSync(site, join(out, 'app'), { recursive: true });

const shots = join(root, 'screenshots');
if (existsSync(shots)) {
  cpSync(shots, join(out, 'screenshots'), { recursive: true });
}

const dossier = buildDossier(out, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(out, 'dossier.json'), dossier);

function countFiles(dir) {
  let files = 0;
  let bytes = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      const sub = countFiles(full);
      files += sub.files;
      bytes += sub.bytes;
    } else {
      files += 1;
      bytes += statSync(full).size;
    }
  }
  return { files, bytes };
}

const totals = countFiles(site);
console.log(
  `Saku Keluarga siap: 5 tampilan, ${totals.files} berkas app, ${totals.bytes} bita, keluaran di ${out}.`,
);
