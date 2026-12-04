// Tests de la recopie de la Médiathèque dans Notion (ADR 0020), avec une API Notion simulée.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lireFiches, proprietes, urlApercu, synchroniser } from '../scripts/medias-vers-notion.mjs';

function simulerNotion(lignes) {
  const appels = [];
  globalThis.fetch = async (url, init) => {
    appels.push({ url: String(url), methode: init.method, corps: JSON.parse(init.body) });
    const reponse = String(url).endsWith('/query') ? { results: lignes, has_more: false } : { id: 'n1' };
    return { ok: true, json: async () => reponse };
  };
  return appels;
}

const ligne = (id, etat = 'Disponible') => ({ id: `p-${id}`, properties: { Identifiant: { title: [{ plain_text: id }] }, État: { select: { name: etat } } } });

test('lit les fiches du dépôt', () => {
  const fiches = lireFiches();
  assert.ok(fiches.some((f) => f.id === 'bureau-conseil'));
  for (const f of fiches) assert.ok(f.alt_fr && f.alt_en && f.droits?.licence, f.id);
});

test("aperçu depuis le dépôt public, pas depuis le site protégé", () => {
  assert.equal(urlApercu('./bureau-conseil.jpg'), 'https://raw.githubusercontent.com/technorousseau/PoC-AI-DXP-BDC/main/site/src/assets/medias/bureau-conseil.jpg');
});

test('propriétés : alt FR/EN, droits, point focal', () => {
  const p = proprietes(lireFiches().find((f) => f.id === 'bureau-conseil'));
  assert.equal(p.Identifiant.title[0].text.content, 'bureau-conseil');
  assert.match(p['Alt EN'].rich_text[0].text.content, /office/);
  assert.equal(p.Expiration.date.start, '2027-12-31');
  assert.equal(p['Point focal'].rich_text[0].text.content, '70 % / 35 %');
  assert.equal(p.État.select.name, 'Disponible');
});

test('crée les nouvelles, met à jour les existantes, marque les retirées', async () => {
  const fiches = lireFiches().slice(0, 2);
  const appels = simulerNotion([ligne(fiches[0].id), ligne('ancienne-image')]);
  const r = await synchroniser({ source: 'src', fiches });
  assert.deepEqual(r, [`mise à jour : ${fiches[0].id}`, `créée : ${fiches[1].id}`, 'retirée du site : ancienne-image']);
  const creation = appels.find((a) => a.url.endsWith('/pages'));
  assert.equal(creation.corps.parent.data_source_id, 'src');
  assert.equal(creation.corps.cover.external.url, urlApercu(fiches[1].fichier));
  assert.equal(creation.corps.children[0].type, 'image');
});

test('une image déjà retirée ne génère pas de nouvel appel', async () => {
  const appels = simulerNotion([ligne('vieille', 'Retirée du site')]);
  const r = await synchroniser({ source: 'src', fiches: [] });
  assert.deepEqual(r, []);
  assert.equal(appels.filter((a) => a.methode === 'PATCH').length, 0);
});
