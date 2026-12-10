// Tests de la recopie dans Notion (ADR 0021), avec une API Notion simulée.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { pagesModifiees, origine, proprietes, blocsModule, recopier, lireEnTete } from '../scripts/recopie-notion.mjs';

const VAUGHAN_FR = 'site/src/content/pages/fr/campagnes/vaughan-transition-electrique/index.md';

/** Remplace fetch : renvoie les réponses prévues et garde la trace des appels. */
function simulerNotion(lignesExistantes) {
  const appels = [];
  globalThis.fetch = async (url, init) => {
    const corps = JSON.parse(init.body);
    appels.push({ url: String(url), methode: init.method, corps });
    const reponse = String(url).endsWith('/query') ? { results: lignesExistantes } : { id: 'p1', url: 'https://www.notion.so/p1' };
    return { ok: true, json: async () => reponse };
  };
  return appels;
}

test('ne retient que les pages FR/EN', () => {
  assert.deepEqual(
    pagesModifiees([VAUGHAN_FR, 'docs/README.md', 'site/src/data/centres/vaughan.json', 'site/src/content/pages/en/about/index.md']),
    [VAUGHAN_FR, 'site/src/content/pages/en/about/index.md'],
  );
});

test("reconnaît une branche de l'Espace Ti-Joe", () => {
  assert.deepEqual(origine('claude/issue-34-20261203-2036'), { ticket: 34 });
  assert.deepEqual(origine('tests-ab'), {});
});

test('propriétés : statut Publié, centre, gabarit campagne', () => {
  const p = proprietes(
    { titre: 'T', langue: 'fr', cleTraduction: 'k', chemin: 'campagnes/k', gabarit: 'accueil-section', region: 'vaughan' },
    'https://github.com/x/y/pull/1',
    'note',
  );
  assert.equal(p.Statut.status.name, 'Publié');
  assert.equal(p.Langue.select.name, 'FR');
  assert.equal(p.Gabarit.select.name, 'campagne');
  assert.deepEqual(p.Centre.multi_select, [{ name: 'Vaughan' }]);
});

test('impact : chiffres avec leur source', () => {
  const blocs = blocsModule({
    type: 'impact',
    titre: 'Chiffres',
    statistiques: [{ valeur: '13,8 %', libelle: 'des ventes', source: 'https://statcan.gc.ca/x', date: '2025-03-17' }],
  });
  const texte = JSON.stringify(blocs);
  assert.match(texte, /13,8 %/);
  assert.match(texte, /statcan\.gc\.ca\/x/);
  assert.match(texte, /2025-03-17/);
});

test('page absente de Notion : une ligne est créée avec le texte des modules', async () => {
  const appels = simulerNotion([]);
  const r = await recopier(VAUGHAN_FR, { source: 'src', prNumero: '#38', prUrl: 'https://github.com/x/y/pull/38', branche: 'claude/issue-34-a' });
  assert.match(r, /^créée/);
  const creation = appels.find((a) => a.url.endsWith('/pages'));
  assert.equal(creation.corps.parent.data_source_id, 'src');
  assert.equal(creation.corps.properties['Lien de la PR'].url, 'https://github.com/x/y/pull/38');
  const texte = JSON.stringify(creation.corps.children);
  assert.match(texte, /Espace Ti-Joe ou @ti-joe \(ticket 34\)/);
  assert.match(texte, /Électrifiez votre entreprise à votre rythme/);
  assert.match(texte, /Comment nous pouvons vous aider/);
});

test('page déjà dans Notion avec cette PR : passe à Publié, sans commentaire', async () => {
  const appels = simulerNotion([{ id: 'l1', properties: { 'Lien de la PR': { url: 'https://github.com/x/y/pull/38' } } }]);
  await recopier(VAUGHAN_FR, { source: 'src', prNumero: '#38', prUrl: 'https://github.com/x/y/pull/38', branche: 'x' });
  const maj = appels.find((a) => a.methode === 'PATCH');
  assert.equal(maj.corps.properties.Statut.status.name, 'Publié');
  assert.equal(maj.corps.properties['Lien de la PR'], undefined);
  assert.equal(appels.some((a) => a.url.endsWith('/comments')), false);
});

test('page Notion modifiée ailleurs : commentaire, texte Notion intact', async () => {
  const appels = simulerNotion([{ id: 'l1', properties: { 'Lien de la PR': { url: 'https://github.com/x/y/pull/17' } } }]);
  const r = await recopier(VAUGHAN_FR, { source: 'src', prNumero: '#50', prUrl: 'https://github.com/x/y/pull/50', branche: 'claude/issue-49-a' });
  assert.match(r, /commentaire/);
  assert.ok(appels.some((a) => a.url.endsWith('/comments')));
  assert.equal(appels.some((a) => a.url.includes('/children')), false);
});

test('page Notion sans lien de PR modifiée ailleurs : lien rempli et commentaire', async () => {
  const appels = simulerNotion([{ id: 'l1', properties: { 'Lien de la PR': { url: null } } }]);
  await recopier(VAUGHAN_FR, { source: 'src', prNumero: '#51', prUrl: 'https://github.com/x/y/pull/51', branche: 'claude/issue-50-a' });
  const maj = appels.find((a) => a.methode === 'PATCH');
  assert.equal(maj.corps.properties['Lien de la PR'].url, 'https://github.com/x/y/pull/51');
  assert.ok(appels.some((a) => a.url.endsWith('/comments')));
});

test('menu fusionné : les lignes Approuvé passent à Publié avec le lien de la PR', async () => {
  const { publierMenu } = await import('../scripts/recopie-notion.mjs');
  const appels = simulerNotion([{ id: 'm1' }, { id: 'm2' }]);
  const r = await publierMenu({ source: 'menu', prUrl: 'https://github.com/x/y/pull/60' });
  assert.match(r, /2 ligne/);
  const majs = appels.filter((a) => a.methode === 'PATCH');
  assert.equal(majs.length, 2);
  assert.equal(majs[0].corps.properties.Statut.status.name, 'Publié');
  assert.equal(majs[0].corps.properties['Lien de la PR'].url, 'https://github.com/x/y/pull/60');
});

test("images de la Médiathèque : aperçu dans Notion depuis le dépôt public", async () => {
  const { urlApercu } = await import('../scripts/recopie-notion.mjs');
  assert.equal(urlApercu('usine-fabrication'), 'https://raw.githubusercontent.com/technorousseau/PoC-AI-DXP-BDC/main/site/src/assets/medias/usine-fabrication.jpg');
  assert.equal(urlApercu('inexistante'), null);
  assert.equal(urlApercu('../secret'), null);
  const blocs = blocsModule({ type: 'image', image: 'usine-fabrication', legende: 'Légende', format: '21/9' });
  const image = blocs.find((b) => b.type === 'image');
  assert.equal(image.image.external.url, urlApercu('usine-fabrication'));
  assert.equal(image.image.caption[0].text.content, 'Légende');
  const cartes = blocsModule({ type: 'cartes', titre: 'T', cartes: [{ titre: 'A', image: 'bureau-conseil' }, { titre: 'B' }] });
  assert.equal(cartes.filter((b) => b.type === 'image').length, 1);
});

test('ressource : sujet et type de ressource en libellés français', async () => {
  const { proprietes } = await import('../scripts/recopie-notion.mjs');
  const props = proprietes({ titre: 'T', langue: 'en', cleTraduction: 'ressource-x', chemin: 'resources/x', gabarit: 'ressource', ressource: { type: 'modele', sujet: 'finances' } }, 'https://github.com/x/y/pull/1', '');
  assert.equal(props.Gabarit.select.name, 'ressource');
  assert.equal(props['Type de ressource'].select.name, 'Modèle');
  assert.equal(props.Sujet.select.name, 'Argent et finances');
});

test('page produit (ADR 0025) : la page exemple devient des blocs Notion lisibles', () => {
  const p = lireEnTete(readFileSync(new URL('../src/content/pages/fr/financement/pret-petite-entreprise.md', import.meta.url), 'utf8'));
  assert.equal(proprietes(p, 'https://github.com/x/pull/1', 'n').Gabarit.select.name, 'produit');
  const blocs = p.modules.flatMap((m) => blocsModule(m));
  const texte = JSON.stringify(blocs);
  for (const attendu of ['Jusqu’à 100 000 $', 'Êtes-vous admissible', 'Témoignage (fictif)', 'Quel montant puis-je emprunter?', '1-877-232-2269', 'Vérifier mon admissibilité']) assert.ok(texte.includes(attendu), attendu);
  for (const m of p.modules) if (m.type !== 'contenu' && m.type !== 'calculatrice-pret' && m.type !== 'formulaire') assert.ok(blocsModule(m).length > 0, m.type);
});

test('ressource (ADR 0026) : sous-sujet et étape du parcours recopiés dans Notion', () => {
  const p = lireEnTete(readFileSync(new URL('../src/content/pages/fr/ressources/aligner-cultures-acquisition/index.md', import.meta.url), 'utf8'));
  const props = proprietes(p, 'https://github.com/x/pull/1', 'n');
  assert.equal(props['Sous-sujet'].select.name, 'Acheter une entreprise');
  assert.equal(props['Étape du parcours'].select.name, 'C Décision');
});
