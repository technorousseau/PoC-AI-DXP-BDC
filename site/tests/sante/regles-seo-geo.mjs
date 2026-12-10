/**
 * Règles SEO et GEO d'une page (ADR 0027), partagées par le contrôle de la CI
 * (tests/seo-geo.mjs, sur dist/) et par le scan quotidien du site en ligne (tests/sante/scanner.mjs).
 *
 * Chaque règle rend { id, categorie: 'seo' | 'geo', niveau: 'erreur' | 'avertissement', ok, fr, en }.
 * « erreur » bloque la PR; « avertissement » est une recommandation affichée au tableau de bord.
 * La grille GEO est la nôtre : il n'existe pas de norme officielle (docs/seo-geo.md).
 */

const HOTE = 'www.pocbdc.info';

const attr = (balise, nom) => balise.match(new RegExp(`\\b${nom}="([^"]*)"`))?.[1];
const metas = (html, cle, valeur) =>
  [...html.matchAll(/<meta\b[^>]*>/g)].map((m) => m[0]).filter((b) => attr(b, cle) === valeur).map((b) => attr(b, 'content'));
const liens = (html) => [...html.matchAll(/<link\b[^>]*>/g)].map((m) => m[0]);
const decoder = (t) => t.replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const absolueChezNous = (u) => { try { return new URL(u).host === HOTE; } catch { return false; } };

/** Page de contenu (ni outil, ni variante) : son <main> est indexé par la recherche du site. */
export const estContenu = (html) => /<main\b[^>]*data-pagefind-body/.test(html);
/** Page de redirection (meta refresh ou redirection d'Astro) : aucune règle ne s'applique. */
export const estRedirection = (html) => /http-equiv="refresh"/i.test(html) || /^<!doctype html><title>Redirecting to:/i.test(html);

function regle(id, categorie, niveau, ok, fr, en) {
  return { id, categorie, niveau, ok: Boolean(ok), fr, en };
}

/** Vérifie une page HTML. Rend la liste de toutes les règles appliquées (réussies ou non). */
export function verifierPage(html) {
  if (estRedirection(html)) return [];
  const r = [];
  const titre = decoder(html.match(/<title>([^<]*)<\/title>/)?.[1] ?? '');
  const description = decoder(metas(html, 'name', 'description')[0] ?? '');
  const nbH1 = (html.match(/<h1[\s>]/g) ?? []).length;
  const canonique = liens(html).find((b) => attr(b, 'rel') === 'canonical');
  const urlCanonique = canonique && attr(canonique, 'href');
  const alternatives = liens(html).filter((b) => attr(b, 'rel') === 'alternate' && attr(b, 'hreflang'));
  const hreflangs = alternatives.map((b) => attr(b, 'hreflang'));
  const langueHtml = html.match(/<html\b[^>]*\blang="([^"]+)"/)?.[1];
  const imagesSansAlt = (html.match(/<img\b(?![^>]*\balt=)[^>]*>/g) ?? []).length;

  // SEO : ce que Google et Bing lisent en premier.
  r.push(regle('titre', 'seo', 'erreur', titre.length >= 10 && titre.length <= 60,
    `Titre de 10 à 60 caractères (actuel : ${titre.length})`, `Title of 10 to 60 characters (now ${titre.length})`));
  r.push(regle('description', 'seo', 'erreur', description.length >= 70 && description.length <= 160,
    `Description de 70 à 160 caractères (actuelle : ${description.length})`, `Description of 70 to 160 characters (now ${description.length})`));
  r.push(regle('h1', 'seo', 'erreur', nbH1 === 1, `Un seul titre H1 (actuel : ${nbH1})`, `Exactly one H1 heading (now ${nbH1})`));
  r.push(regle('langue', 'seo', 'erreur', /^(fr|en)-CA$/.test(langueHtml ?? ''), 'Langue de la page déclarée (fr-CA ou en-CA)', 'Page language declared (fr-CA or en-CA)'));
  r.push(regle('canonique', 'seo', 'erreur', urlCanonique && absolueChezNous(urlCanonique),
    'Adresse canonique sur le site', 'Canonical URL on this site'));
  const hreflangOk = hreflangs.includes('fr-CA') && hreflangs.includes('en-CA') && hreflangs.includes('x-default')
    && alternatives.every((b) => absolueChezNous(attr(b, 'href')))
    && alternatives.some((b) => attr(b, 'href') === urlCanonique);
  r.push(regle('hreflang', 'seo', 'erreur', hreflangOk,
    'Versions FR, EN et x-default liées (hreflang), dont la page elle-même', 'FR, EN and x-default versions linked (hreflang), including the page itself'));
  const og = ['og:title', 'og:description', 'og:image', 'og:url'].every((p) => metas(html, 'property', p)[0]);
  r.push(regle('open-graph', 'seo', 'erreur', og, 'Aperçu de partage Open Graph (titre, description, image, adresse)', 'Open Graph share preview (title, description, image, URL)'));
  r.push(regle('images-alt', 'seo', 'erreur', imagesSansAlt === 0, `Texte alternatif sur chaque image (${imagesSansAlt} manquant)`, `Alt text on every image (${imagesSansAlt} missing)`));

  if (!estContenu(html)) return r;

  // GEO : ce qui aide un moteur de réponse IA à comprendre la page et à la citer.
  const blocs = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => m[1]);
  let graphe = [];
  let jsonValide = blocs.length > 0;
  for (const b of blocs) {
    try {
      const j = JSON.parse(b);
      if (j['@context'] !== 'https://schema.org') jsonValide = false;
      graphe.push(...(j['@graph'] ?? [j]));
    } catch { jsonValide = false; }
  }
  const types = graphe.map((n) => n['@type']);
  r.push(regle('donnees-structurees', 'geo', 'erreur', jsonValide && types.includes('Organization') && (types.includes('WebPage') || types.includes('Article')),
    'Données structurées schema.org valides (organisation et page)', 'Valid schema.org structured data (organization and page)'));
  r.push(regle('fil-ariane', 'geo', 'erreur', types.includes('BreadcrumbList'), "Fil d'Ariane décrit en données structurées", 'Breadcrumb described in structured data'));
  const page = graphe.find((n) => n['@type'] === 'WebPage' || n['@type'] === 'Article');
  r.push(regle('date-mise-a-jour', 'geo', 'erreur', page?.dateModified && /<time\b[^>]*datetime=/.test(html),
    'Date de mise à jour visible et dans les données structurées', 'Last-updated date visible and in structured data'));
  r.push(regle('en-bref', 'geo', 'avertissement', /class="(en-bref|entete-ressource__resume)"/.test(html),
    "Résumé « En bref » en tête de page (réponse courte facile à citer)", 'An "In brief" summary at the top (a short answer that is easy to quote)'));
  const main = html.match(/<main\b[\s\S]*<\/main>/)?.[0] ?? '';
  const mots = decoder(main.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ')).split(/\s+/).filter(Boolean).length;
  r.push(regle('contenu', 'geo', 'avertissement', mots >= 150, `Au moins 150 mots de contenu (actuel : ${mots})`, `At least 150 words of content (now ${mots})`));
  const chiffres = (main.match(/class="impact__item"/g) ?? []).length;
  if (chiffres) {
    const sources = (main.match(/class="impact__source"/g) ?? []).length;
    r.push(regle('chiffres-sources', 'geo', 'erreur', sources === chiffres, 'Chaque chiffre cite sa source et sa date', 'Every statistic cites its source and date'));
  }
  return r;
}

/** Règles du site entier : robots.txt, plan du site et llms.txt. */
export function verifierSite({ robots, sitemap, llms, pagesContenu }) {
  const listees = new Set([...(sitemap ?? '').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname));
  const absentes = pagesContenu.filter((p) => !listees.has(p));
  return [
    regle('robots-sitemap', 'seo', 'erreur', /^Sitemap:\s*https:\/\/www\.pocbdc\.info\/sitemap\.xml/m.test(robots ?? ''),
      'robots.txt indique le plan du site', 'robots.txt points to the sitemap'),
    regle('sitemap', 'seo', 'erreur', sitemap && absentes.length === 0,
      `Plan du site complet (${absentes.length} page(s) absente(s))`, `Complete sitemap (${absentes.length} page(s) missing)`),
    regle('llms-txt', 'geo', 'erreur', llms && llms.startsWith('# ') && llms.includes('https://www.pocbdc.info/'),
      'Sommaire llms.txt pour les moteurs IA', 'llms.txt summary for AI engines'),
  ];
}
