/**
 * Contrôles de contenu sur le site généré (bloquants en CI) :
 * - chaque page a sa langue, un titre, une description et la balise noindex;
 * - chaque page FR/EN pointe vers une version dans l'autre langue qui existe (langues officielles);
 * - GTM est présent avec le mode de consentement « denied » par défaut, avant le chargeur;
 * - chaque lien interne du menu du haut mène à une page qui existe;
 * - aucun texte de remplissage (lorem ipsum, TODO, XXX) n'est publié;
 * - normes de contenu BDC.ca (docs/normes-contenu.md) : images avec alt, titres sans saut de
 *   niveau, pas de <b>, ponctuation FR/EN. D'autres écarts sont signalés comme avertissements.
 */
import { readFile, readdir, access } from 'node:fs/promises';
import { join } from 'node:path';
import { listerPages } from './pages.mjs';

const erreurs = [];
const avertissements = [];
const MOIS_JOURS_EN = /\b(january|february|march|april|june|july|august|september|october|november|december|monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/;
const NOMBRES_EN_LETTRES = { fr: /\b(deux|trois|quatre|cinq|six|sept|huit|neuf|dix|douze|quinze|vingt|cent|mille)\s+\p{L}{3,}/iu, en: /\b(two|three|four|five|six|seven|eight|nine|ten|twelve|fifteen|twenty|hundred|thousand)\s+\p{L}{3,}/iu };

/** Texte visible du contenu principal (sans scripts, styles ni balises). */
function texteVisible(html) {
  const main = html.match(/<main[\s\S]*<\/main>/)?.[0] ?? '';
  return main.replace(/<(script|style|noscript)[\s\S]*?<\/\1>/g, ' ').replace(/<\/?(a|span|strong|sup|em|abbr)\b[^>]*>/g, '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;|&#xA0;/g, '\u00A0');
}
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
  // Normes de contenu BDC.ca
  const langue = html.match(/<html lang="(fr|en)/)?.[1];
  const avert = (m) => avertissements.push(`${page} : ${m}`);
  for (const img of html.match(/<img\b[^>]*>/g) ?? []) if (!/\balt="/.test(img)) err(`image sans texte alternatif (${img.slice(0, 60)}…)`);
  if (/<b>|<b\s/.test(html)) err('balise <b> : utiliser <strong>');
  const niveaux = [...(html.match(/<main[\s\S]*<\/main>/)?.[0] ?? '').matchAll(/<h([1-6])\b/g)].map((m) => Number(m[1]));
  niveaux.forEach((n, i) => { if (i && n > niveaux[i - 1] + 1) err(`saut de niveau de titre (h${niveaux[i - 1]} puis h${n})`); });
  const texte = texteVisible(html);
  if (langue === 'fr' && /\S[ \u00A0\u202F]+[:;!?»]|«[ \u00A0\u202F]/.test(texte)) err('espace avant la ponctuation ou dans les guillemets (norme FR)');
  if (langue === 'en' && /\d[ \u00A0]+%/.test(texte)) err('espace avant % (norme EN : 100%)');
  if (langue === 'en' && MOIS_JOURS_EN.test(texte)) avert('mois ou jour sans majuscule (norme EN)');
  if (NOMBRES_EN_LETTRES[langue]?.test(texte)) avert('nombre écrit en lettres : l’écrire en chiffres (ex. 10 entreprises)');
  for (const m of texte.matchAll(/(?<![\d-])(\(?\d{3}\)?[ .]\d{3}[ .-]\d{4}|1[ .]\d{3}[ .]\d{3}[ .-]\d{4})(?!\d)/g)) avert(`numéro de téléphone « ${m[1]} » : format attendu 1-888-463-6232`);
  for (const m of (html.match(/<main[\s\S]*<\/main>/)?.[0] ?? '').matchAll(/<h[12][^>]*>([\s\S]*?)<\/h[12]>/g)) {
    const t = m[1].replace(/<[^>]+>/g, '').trim();
    if (t.includes(':')) avert(`titre avec deux-points (à éviter) : « ${t} »`);
    const mots = t.split(/\s+/).slice(1).filter((w) => w.length > 3);
    if (langue === 'en' && mots.length >= 3 && mots.filter((w) => /^\p{Lu}\p{Ll}/u.test(w)).length / mots.length > 0.6) avert(`titre en « Title Case » (norme : majuscule au premier mot seulement) : « ${t} »`);
  }
  if (/<(em|i)>/.test(html.match(/<main[\s\S]*<\/main>/)?.[0] ?? '')) avert('italique dans le contenu (à éviter)');

  const alt = html.match(/<link rel="alternate" hreflang="[^"]+" href="https?:\/\/[^/]+(\/[^"]*)"/);
  if (!alt) err('lien vers l’autre langue manquant');
  else await access(join('dist', alt[1], 'index.html')).catch(() => err(`version dans l'autre langue introuvable (${alt[1]})`));
}

// Tests A/B (ADR 0004) : chaque test actif a ses pages A et B, et la variante B ne
// change que des modules (même langue, même page dans l'autre langue).
for (const f of (await readdir('src/data/experiences').catch(() => [])).filter((n) => n.endsWith('.json'))) {
  const cle = f.replace(/\.json$/, '');
  const exp = JSON.parse(await readFile(join('src/data/experiences', f), 'utf8'));
  if (!exp.actif) continue;
  for (const url of exp.pages) {
    const a = await readFile(join('dist', url, 'index.html'), 'utf8').catch(() => null);
    const b = await readFile(join('dist', 'ab', cle, url, 'index.html'), 'utf8').catch(() => null);
    if (!a) { erreurs.push(`test A/B ${cle} : page ${url} introuvable`); continue; }
    if (!b) { erreurs.push(`test A/B ${cle} : variante B de ${url} introuvable (varianteB manquante dans la page?)`); continue; }
    if (!a.includes(`data-experience="${cle}" data-variante="a"`)) erreurs.push(`test A/B ${cle} : ${url} ne signale pas la variante A`);
    if (!b.includes(`data-experience="${cle}" data-variante="b"`)) erreurs.push(`test A/B ${cle} : la variante B de ${url} ne se signale pas`);
    if (texteVisible(a) === texteVisible(b)) erreurs.push(`test A/B ${cle} : les variantes A et B de ${url} sont identiques`);
  }
}

// Menu du haut (ADR 0022 et 0028) : chaque lien interne mène à une page qui existe
// (un filtre ?sujet= ou ?type= est permis : on vérifie la page sans le filtre).
const menu = JSON.parse(await readFile('src/data/menu.json', 'utf8'));
for (const l of ['fr', 'en']) {
  const liens = [...menu[l].haut, ...menu[l].principal.flatMap((e) => (e.colonnes ? e.colonnes.flatMap((c) => c.liens) : [e]))];
  for (const x of liens) {
    const chemin = x.url.split(/[?#]/)[0];
    if (x.url.startsWith('/') && !(await access(join('dist', chemin, 'index.html')).then(() => true, () => false))) {
      erreurs.push(`menu ${l} : « ${x.libelle} » pointe vers ${x.url}, page introuvable`);
    }
  }
}

if (avertissements.length) console.warn(`⚠ ${avertissements.length} avertissement(s) de normes de contenu :\n- ` + avertissements.join('\n- '));
if (erreurs.length) {
  console.error(`✗ ${erreurs.length} problème(s) de contenu :\n- ` + erreurs.join('\n- '));
  process.exit(1);
}
console.log(`✓ Contenu conforme (${pages.length} pages vérifiées)`);
