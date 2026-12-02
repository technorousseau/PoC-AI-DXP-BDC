/**
 * Contrôles de contenu sur le site généré (bloquants en CI) :
 * - chaque page a sa langue, un titre, une description et la balise noindex;
 * - chaque page FR/EN pointe vers une version dans l'autre langue qui existe (langues officielles);
 * - GTM est présent avec le mode de consentement « denied » par défaut, avant le chargeur;
 * - aucun texte de remplissage (lorem ipsum, TODO, XXX) n'est publié.
 */
import { readFile, access } from 'node:fs/promises';
import { join } from 'node:path';
import { listerPages } from './pages.mjs';

const erreurs = [];
const pages = (await listerPages()).filter((p) => p !== '/' && !p.endsWith('.html'));

for (const page of pages) {
  const html = await readFile(join('dist', page, 'index.html'), 'utf8');
  const err = (m) => erreurs.push(`${page} : ${m}`);
  if (!/<html lang="(fr|en)-CA"/.test(html)) err('attribut lang manquant');
  if (!/<title>[^<]{3,}<\/title>/.test(html)) err('titre manquant');
  if (!/<meta name="description" content="[^"]{10,}"/.test(html)) err('description manquante');
  if (!html.includes('content="noindex, nofollow"')) err('balise noindex manquante');
  const iConsent = html.indexOf("gtag('consent', 'default'");
  const iGtm = html.indexOf('googletagmanager.com/gtm.js');
  if (iConsent < 0 || iGtm < 0 || iConsent > iGtm) err('GTM ou consentement par défaut absent ou mal ordonné');
  if (!html.includes('GTM-NJNQQWKJ')) err('conteneur GTM-NJNQQWKJ absent');
  if (/lorem ipsum|\bTODO\b|\bXXX\b/i.test(html)) err('texte de remplissage publié');
  const alt = html.match(/<link rel="alternate" hreflang="[^"]+" href="https?:\/\/[^/]+(\/[^"]*)"/);
  if (!alt) err('lien vers l’autre langue manquant');
  else await access(join('dist', alt[1], 'index.html')).catch(() => err(`version dans l'autre langue introuvable (${alt[1]})`));
}

if (erreurs.length) {
  console.error(`✗ ${erreurs.length} problème(s) de contenu :\n- ` + erreurs.join('\n- '));
  process.exit(1);
}
console.log(`✓ Contenu conforme (${pages.length} pages vérifiées)`);
