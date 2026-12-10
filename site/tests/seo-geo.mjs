/**
 * Contrôle SEO et GEO de toutes les pages générées (ADR 0027), bloquant en CI.
 * Les « erreurs » font échouer la PR; les « avertissements » sont seulement affichés
 * (et repris au tableau de bord « Santé du site »).
 */
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { listerPages } from './pages.mjs';
import { estContenu, verifierPage, verifierSite } from './sante/regles-seo-geo.mjs';

const lire = (f) => readFile(join('dist', f), 'utf8').catch(() => '');
const pages = (await listerPages()).filter((p) => !p.endsWith('.html') || p === '/404.html');
let erreurs = 0;
let avertissements = 0;
const pagesContenu = [];
for (const chemin of pages) {
  const html = await lire(chemin.endsWith('.html') ? chemin : join(chemin, 'index.html'));
  if (estContenu(html) && !chemin.startsWith('/variantes/') && !chemin.startsWith('/ab/')) pagesContenu.push(chemin);
  for (const r of verifierPage(html).filter((x) => !x.ok)) {
    if (r.niveau === 'erreur') { erreurs++; console.error(`✗ ${chemin} : [${r.categorie}] ${r.fr}`); }
    else avertissements++;
  }
}
for (const r of verifierSite({ robots: await lire('robots.txt'), sitemap: await lire('sitemap.xml'), llms: await lire('llms.txt'), pagesContenu }).filter((x) => !x.ok)) {
  erreurs++;
  console.error(`✗ site : [${r.categorie}] ${r.fr}`);
}
if (erreurs) process.exit(1);
console.log(`✓ SEO et GEO : aucune erreur sur ${pages.length} pages (${avertissements} recommandation(s) au tableau de bord « Santé du site »)`);
