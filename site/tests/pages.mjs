import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';

/**
 * Liste toutes les pages HTML générées, en chemins publics (« /fr/a-propos/ »).
 * Les pages de redirection d'Astro (ex. /ti-joe/ -> /fr/ti-joe/) sont exclues.
 */
export async function listerPages(racine = 'dist') {
  const out = [];
  async function parcourir(dossier) {
    for (const e of await readdir(dossier, { withFileTypes: true })) {
      const p = join(dossier, e.name);
      if (e.isDirectory()) { if (!['_astro', 'pagefind'].includes(e.name)) await parcourir(p); }
      else if (e.name.endsWith('.html') && !/^<!doctype html><title>Redirecting to:/.test(await readFile(p, 'utf8'))) out.push(p);
    }
  }
  await parcourir(racine);
  return out.map((f) => '/' + f.slice(racine.length + 1).replace(/index\.html$/, '').replace(/\\/g, '/'));
}
