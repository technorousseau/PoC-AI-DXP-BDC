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
await navigateur.close();
serveur.fermer();
if (total) process.exit(1);
console.log(`✓ Aucune violation grave d'accessibilité (${pages.length} pages)`);
