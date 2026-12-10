/**
 * Scan « Santé du site » (ADR 0027) : visite chaque page du site en ligne (ou de dist/ en local)
 * et mesure 5 choses : accessibilité (axe-core), SEO et GEO (tests/sante/regles-seo-geo.mjs),
 * performance (Lighthouse sur 4 pages types) et liens brisés. Écrit rapport.json et
 * historique.json, que la page /fr/sante-du-site/ affiche.
 *
 * Variables :
 *   SANTE_URL           adresse du site (défaut : dist/ servi en local)
 *   SANTE_IDENTIFIANTS  « utilisateur:motdepasse » du site protégé (secret SITE_IDENTIFIANTS)
 *   HISTORIQUE          historique.json précédent (facultatif), complété puis réécrit
 *   SORTIE              dossier de sortie (défaut : sante-sortie)
 *   CHROME_PATH         navigateur pour Lighthouse et Playwright (facultatif)
 */
import { chromium } from 'playwright';
import { AxeBuilder } from '@axe-core/playwright';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { demarrer } from '../serveur.mjs';
import { estContenu, verifierPage, verifierSite } from './regles-seo-geo.mjs';

const exec = promisify(execFile);
const require = createRequire(import.meta.url);
const axeFr = require('axe-core/locales/fr.json');

const SORTIE = process.env.SORTIE ?? 'sante-sortie';
const identifiants = process.env.SANTE_IDENTIFIANTS ?? '';
const serveurLocal = process.env.SANTE_URL ? null : await demarrer();
const BASE = (process.env.SANTE_URL ?? serveurLocal.url).replace(/\/$/, '');
const entetes = identifiants ? { Authorization: 'Basic ' + Buffer.from(identifiants).toString('base64') } : {};
const [utilisateur, ...reste] = identifiants.split(':');
const httpCredentials = identifiants ? { username: utilisateur, password: reste.join(':') } : undefined;

/** Pages outils (hors plan du site) : vérifiées pour le SEO et l'accessibilité seulement. */
const OUTILS = ['/fr/ti-joe/', '/en/ti-joe/', '/fr/recherche/', '/en/search/', '/fr/mediatheque/', '/en/media-library/', '/fr/sante-du-site/', '/en/site-health/'];
/** Pages types mesurées par Lighthouse (performance). */
const LIGHTHOUSE = ['/fr/a-propos/', '/en/about/', '/fr/campagnes/vaughan-transition-electrique/', '/fr/ressources/'];

async function lire(chemin) {
  const r = await fetch(BASE + chemin, { headers: entetes, redirect: 'follow' });
  return { statut: r.status, texte: r.ok ? await r.text() : '' };
}

/** Lance des tâches avec au plus n en parallèle. */
async function parLots(elements, n, tache) {
  const resultats = [];
  let i = 0;
  await Promise.all(Array.from({ length: Math.min(n, elements.length) }, async () => {
    while (i < elements.length) { const k = i++; resultats[k] = await tache(elements[k]); }
  }));
  return resultats;
}

const debut = Date.now();
const robots = (await lire('/robots.txt')).texte;
const sitemap = (await lire('/sitemap.xml')).texte;
const llms = (await lire('/llms.txt')).texte;
const duPlan = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
const chemins = [...new Set([...duPlan, ...OUTILS])];

const problemes = [];
const regles = { seo: { ok: 0, total: 0 }, geo: { ok: 0, total: 0 } };
const liensInternes = new Map(); // url -> page où le lien a été vu
const liensExternes = new Map();
let pagesSansViolationGrave = 0;
const pagesContenu = [];

const navigateur = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
// Un seul contexte pour tout le scan : les fichiers communs (CSS, JS, images) restent en cache,
// ce qui garde le scan loin de la limite de débit du pare-feu (WAF, 1 000 requêtes / 5 min par IP).
// Aucun consentement n'est donné : le bandeau des témoins reste affiché et audité sur chaque page.
const contexte = await navigateur.newContext({ httpCredentials });
await contexte.route(/googletagmanager\.com|formbricks\.com|clarity\.ms/, (r) => r.abort());
await contexte.addInitScript(() => Object.defineProperty(navigator, 'webdriver', { get: () => false }));
for (const chemin of chemins) {
  const page = await contexte.newPage();
  const reponse = await page.goto(BASE + chemin, { waitUntil: 'load' }).catch(() => null);
  const statut = reponse?.status() ?? 0;
  if (!reponse || statut >= 400) {
    problemes.push({ page: chemin, categorie: 'liens', niveau: 'erreur', regle: 'page-inaccessible', fr: `La page répond ${statut || 'pas'}`, en: `The page returns ${statut || 'nothing'}` });
    await page.close();
    continue;
  }
  // SEO et GEO : sur le HTML envoyé par le serveur, comme le lit un robot.
  const html = await reponse.text();
  if (estContenu(html) && duPlan.includes(chemin)) pagesContenu.push(chemin);
  for (const r of verifierPage(html)) {
    regles[r.categorie].total++;
    if (r.ok) regles[r.categorie].ok++;
    else problemes.push({ page: chemin, categorie: r.categorie, niveau: r.niveau, regle: r.id, fr: r.fr, en: r.en });
  }
  // Accessibilité : sur la page affichée, bandeau des témoins compris (comme tests/a11y.mjs).
  await page.waitForFunction(() => {
    const b = document.querySelector('#cc-main .cm');
    return b && getComputedStyle(b).opacity === '1';
  }, null, { timeout: 3000 }).catch(() => {});
  await page.waitForTimeout(300);
  const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
  let graves = 0;
  for (const v of axe.violations) {
    const grave = ['serious', 'critical'].includes(v.impact ?? '');
    if (grave) graves++;
    problemes.push({ page: chemin, categorie: 'accessibilite', niveau: grave ? 'erreur' : 'avertissement', regle: v.id,
      fr: `${axeFr.rules?.[v.id]?.help ?? v.help} (${v.nodes.length} élément(s))`, en: `${v.help} (${v.nodes.length} element(s))` });
  }
  if (!graves) pagesSansViolationGrave++;
  // Liens : relevés dans le HTML, vérifiés une seule fois chacun plus bas.
  for (const [, href] of html.matchAll(/<a\b[^>]*\bhref="([^"#][^"]*)"/g)) {
    if (/^(mailto|tel|javascript):/.test(href)) continue;
    const url = new URL(href.replace(/&amp;/g, '&'), BASE + chemin);
    if (url.origin === new URL(BASE).origin) {
      if (!url.pathname.startsWith('/api/')) { url.hash = ''; url.search = ''; if (!liensInternes.has(url.pathname)) liensInternes.set(url.pathname, chemin); }
    } else if (/^https?:$/.test(url.protocol) && !liensExternes.has(url.href)) liensExternes.set(url.href, chemin);
  }
  await page.close();
}
await contexte.close();
await navigateur.close();

for (const r of verifierSite({ robots, sitemap, llms, pagesContenu })) {
  regles[r.categorie].total++;
  if (r.ok) regles[r.categorie].ok++;
  else problemes.push({ page: '/', categorie: r.categorie, niveau: r.niveau, regle: r.id, fr: r.fr, en: r.en });
}

// Liens internes (bloquants) et externes (informatifs : un site tiers peut refuser les robots).
const internes = await parLots([...liensInternes], 4, async ([chemin, de]) => {
  const r = await fetch(BASE + chemin, { method: 'HEAD', headers: entetes, redirect: 'follow' }).catch(() => null);
  return { chemin, de, statut: r?.status ?? 0 };
});
const brisesInternes = internes.filter((l) => l.statut >= 400 || l.statut === 0);
for (const l of brisesInternes) {
  problemes.push({ page: l.de, categorie: 'liens', niveau: 'erreur', regle: 'lien-interne', fr: `Lien brisé vers ${l.chemin} (${l.statut || 'aucune réponse'})`, en: `Broken link to ${l.chemin} (${l.statut || 'no response'})` });
}
const externes = await parLots([...liensExternes], 8, async ([url, de]) => {
  const r = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0 (sante-du-site PoC)' }, redirect: 'follow', signal: AbortSignal.timeout(15000) }).catch(() => null);
  return { url, de, statut: r?.status ?? 0 };
});
for (const l of externes.filter((x) => x.statut >= 400 && ![403, 429].includes(x.statut))) {
  problemes.push({ page: l.de, categorie: 'liens', niveau: 'avertissement', regle: 'lien-externe', fr: `Lien externe à vérifier : ${l.url} (${l.statut})`, en: `External link to check: ${l.url} (${l.statut})` });
}

// Performance : Lighthouse (même version que la CI), profil ordinateur, GTM bloqué.
const mesures = [];
const fichierEntetes = join(tmpdir(), 'sante-entetes.json');
await writeFile(fichierEntetes, JSON.stringify(entetes));
for (const chemin of LIGHTHOUSE) {
  try {
    const { stdout } = await exec('npx', ['--yes', 'lighthouse@12.6.1', BASE + chemin, '--quiet', '--output=json', '--preset=desktop',
      '--only-categories=performance', `--extra-headers=${fichierEntetes}`, '--blocked-url-patterns=*googletagmanager.com*',
      '--chrome-flags=--headless=new --no-sandbox'], { maxBuffer: 64 * 1024 * 1024, timeout: 180000 });
    const r = JSON.parse(stdout);
    const m = { page: chemin, score: Math.round(r.categories.performance.score * 100), lcp: r.audits['largest-contentful-paint'].numericValue, cls: r.audits['cumulative-layout-shift'].numericValue, tbt: r.audits['total-blocking-time'].numericValue };
    mesures.push(m);
    if (m.lcp > 2500) problemes.push({ page: chemin, categorie: 'performance', niveau: 'erreur', regle: 'lcp', fr: `Affichage du contenu principal trop lent (LCP ${Math.round(m.lcp)} ms, cible 2 500)`, en: `Main content too slow to appear (LCP ${Math.round(m.lcp)} ms, target 2,500)` });
    if (m.cls > 0.1) problemes.push({ page: chemin, categorie: 'performance', niveau: 'erreur', regle: 'cls', fr: `La page bouge pendant le chargement (CLS ${m.cls.toFixed(2)}, cible 0,1)`, en: `Layout shifts while loading (CLS ${m.cls.toFixed(2)}, target 0.1)` });
    if (m.tbt > 200) problemes.push({ page: chemin, categorie: 'performance', niveau: 'erreur', regle: 'tbt', fr: `Page occupée trop longtemps (TBT ${Math.round(m.tbt)} ms, cible 200)`, en: `Page busy for too long (TBT ${Math.round(m.tbt)} ms, target 200)` });
  } catch (e) {
    console.warn(`Lighthouse indisponible pour ${chemin} : ${String(e.message ?? e).slice(0, 200)}`);
  }
}
serveurLocal?.fermer();

const pct = (ok, total) => (total ? Math.round((100 * ok) / total) : null);
const moyenne = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);
const nbPages = chemins.length;
const scores = {
  accessibilite: pct(pagesSansViolationGrave, nbPages),
  seo: pct(regles.seo.ok, regles.seo.total),
  geo: pct(regles.geo.ok, regles.geo.total),
  performance: mesures.length ? Math.round(moyenne(mesures.map((m) => m.score))) : null,
  liens: pct(internes.length - brisesInternes.length, internes.length),
};
const date = new Date().toISOString();
const rapport = {
  date,
  dureeSecondes: Math.round((Date.now() - debut) / 1000),
  site: process.env.SANTE_URL ?? 'local (dist/)',
  pages: nbPages,
  scores,
  mesures: {
    pagesSansViolationGrave,
    regles,
    liens: { internes: internes.length, internesBrises: brisesInternes.length, externes: externes.length },
    performance: mesures,
  },
  problemes: problemes.sort((a, b) => (a.niveau === b.niveau ? 0 : a.niveau === 'erreur' ? -1 : 1)),
};

const historique = process.env.HISTORIQUE ? JSON.parse(await readFile(process.env.HISTORIQUE, 'utf8').catch(() => '[]')) : [];
historique.push({ date, scores, erreurs: problemes.filter((p) => p.niveau === 'erreur').length });
await mkdir(SORTIE, { recursive: true });
await writeFile(join(SORTIE, 'rapport.json'), JSON.stringify(rapport, null, 1));
await writeFile(join(SORTIE, 'historique.json'), JSON.stringify(historique.slice(-90)));

console.log(`Santé du site (${nbPages} pages, ${rapport.dureeSecondes} s) : ${Object.entries(scores).map(([k, v]) => `${k} ${v ?? 'n/d'}`).join(' · ')}`);
console.log(`${problemes.filter((p) => p.niveau === 'erreur').length} problème(s) à corriger, ${problemes.filter((p) => p.niveau === 'avertissement').length} recommandation(s).`);
