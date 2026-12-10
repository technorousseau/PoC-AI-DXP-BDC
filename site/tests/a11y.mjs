/**
 * Accessibilité (cible WCAG 2.1 AA, règles 2.2 AA en plus) avec axe-core sur toutes les pages générées.
 * Le bandeau des témoins est affiché pendant le test (il fait partie de ce que voit chaque visiteur).
 * Bloquant en CI : toute violation « serious » ou « critical » fait échouer la PR.
 */
import { chromium } from 'playwright';
import { AxeBuilder } from '@axe-core/playwright';
import { demarrer } from './serveur.mjs';
import { listerPages } from './pages.mjs';

const serveur = await demarrer();
const navigateur = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
const pages = (await listerPages()).filter((p) => p !== '/' && !p.endsWith('.html'));
let total = 0;

for (const chemin of pages) {
  const contexte = await navigateur.newContext();
  const page = await contexte.newPage();
  // Bloque GTM pendant les tests : on teste notre code, pas celui de Google.
  await page.route(/googletagmanager\.com|formbricks\.com/, (r) => r.abort());
  // CookieConsent masque son bandeau aux robots : on le force pour l'auditer aussi.
  await page.addInitScript(() => Object.defineProperty(navigator, 'webdriver', { get: () => false }));
  await page.goto(serveur.url + chemin);
  // Attend la fin de l'apparition en fondu du bandeau, sinon axe mesure des couleurs à demi transparentes.
  await page.waitForFunction(() => {
    const b = document.querySelector('#cc-main .cm');
    return b && getComputedStyle(b).opacity === '1' && getComputedStyle(b.querySelector('#cm__title') ?? b).opacity === '1';
  }, null, { timeout: 3000 }).catch(() => {});
  await page.waitForTimeout(400);
  const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
  const graves = r.violations.filter((v) => ['serious', 'critical'].includes(v.impact ?? ''));
  for (const v of graves) {
    total++;
    console.error(`✗ ${chemin} : [${v.impact}] ${v.id} — ${v.help} (${v.nodes.length} élément(s)) ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
  }
  await contexte.close();
}
// En-tête sur 2 lignes (ADR 0028) : audit aussi avec chaque méga-menu ouvert, sur grand écran
// et dans le panneau « Menu » des petits écrans.
for (const [chemin, largeur] of [['/fr/a-propos/', 1440], ['/en/about/', 1440], ['/fr/a-propos/', 390]]) {
  const contexte = await navigateur.newContext({ viewport: { width: largeur, height: 900 } });
  const page = await contexte.newPage();
  await page.route(/googletagmanager\.com|formbricks\.com/, (r) => r.abort());
  await page.goto(serveur.url + chemin);
  await page.evaluate(() => document.querySelector('#cc-main')?.remove());
  if (largeur < 1024) await page.click('.entete__burger');
  const n = await page.locator('.entete__ouvrir').count();
  for (let i = 0; i < n; i++) {
    await page.locator('.entete__ouvrir').nth(i).click();
    const r = await new AxeBuilder({ page }).include('.entete').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
    for (const v of r.violations.filter((v) => ['serious', 'critical'].includes(v.impact ?? ''))) {
      total++;
      console.error(`✗ ${chemin} (${largeur} px, méga-menu ${i + 1} ouvert) : [${v.impact}] ${v.id} — ${v.help} ${v.nodes.map((x) => x.target.join(' ')).join(', ')}`);
    }
  }
  await contexte.close();
}
await navigateur.close();
serveur.fermer();
if (total) process.exit(1);
console.log(`✓ Aucune violation grave d'accessibilité (${pages.length} pages)`);
