// Tests de la fonction CloudFront « entrée » avec un KeyValueStore simulé :
//   node --test infra/terraform/fonctions/entree.test.mjs
// Le code est chargé tel que Terraform le publie (gabarit ${kvs_id} remplacé).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const source = await readFile(new URL('./entree.js', import.meta.url), 'utf8');
const AUTH = Buffer.from('demo:secret-de-test').toString('base64');
const MAGASIN = {
  auth: AUTH,
  centres: JSON.stringify(['burnaby', 'vaughan']),
  pages_regionales: JSON.stringify(['/fr/a-propos/', '/en/about/']),
  'geo:CA-BC': 'burnaby',
  experiences: JSON.stringify([
    { c: 'vaughan-accroche', u: ['/fr/campagnes/vaughan-transition-electrique/'], p: 50 },
    { c: 'apropos-test', u: ['/fr/a-propos/'], p: 100 },
  ]),
};

async function charger(magasin) {
  globalThis.__kvs = { get: async (k) => { if (magasin[k] === undefined) throw new Error('absent'); return magasin[k]; } };
  const code = source
    .replace("import cf from 'cloudfront';", 'const cf = { kvs: () => globalThis.__kvs };')
    .replace('${kvs_id}', 'kvs-test') + '\nexport { handler };';
  return (await import('data:text/javascript,' + encodeURIComponent(code) + '%2F%2F' + Math.random())).handler;
}

function requete(uri, { cookies = {}, querystring = {}, headers = {} } = {}) {
  return {
    request: {
      uri,
      headers: { host: { value: 'www.pocbdc.info' }, authorization: { value: 'Basic ' + AUTH }, ...headers },
      cookies: Object.fromEntries(Object.entries(cookies).map(([k, v]) => [k, { value: v }])),
      querystring: Object.fromEntries(Object.entries(querystring).map(([k, v]) => [k, { value: v }])),
    },
  };
}

const handler = await charger(MAGASIN);

function sansMotDePasse(uri, options) {
  const e = requete(uri, options);
  delete e.request.headers.authorization;
  return e;
}
const JETON = (await import('node:crypto')).createHash('sha256').update('poc-acces:' + AUTH).digest('hex');

test('sans code : la page de connexion est servie à l’adresse demandée (pas de fenêtre Basic)', async () => {
  const r = await handler(sansMotDePasse('/fr/a-propos/'));
  assert.equal(r.uri, '/connexion.html');
  assert.equal(r.headers['www-authenticate'], undefined);
});

test('lien ?acces=<code> valide : témoin de 30 jours et redirection vers l’adresse propre', async () => {
  const r = await handler(sansMotDePasse('/fr/financement/pret-petite-entreprise/', { querystring: { acces: 'secret-de-test' } }));
  assert.equal(r.statusCode, 302);
  assert.equal(r.headers.location.value, '/fr/financement/pret-petite-entreprise/');
  assert.equal(r.cookies.poc_acces.value, JETON);
  assert.match(r.cookies.poc_acces.attributes, /Max-Age=2592000/);
  assert.match(r.cookies.poc_acces.attributes, /HttpOnly/);
  assert.ok(!r.cookies.poc_acces.value.includes('secret'), 'le témoin ne contient pas le code');
});

test('code avec caractères spéciaux encodés par le navigateur (« ] » → %5D, espace → +)', async () => {
  const special = await charger({ ...MAGASIN, auth: Buffer.from('demo:V]01 x]5').toString('base64') });
  const e = requete('/fr/a-propos/', { querystring: { acces: 'V%5D01+x%5D5' } });
  delete e.request.headers.authorization;
  assert.equal((await special(e)).statusCode, 302);
});

test('code complet « utilisateur:motdepasse » accepté aussi', async () => {
  const r = await handler(sansMotDePasse('/fr/a-propos/', { querystring: { acces: 'demo%3Asecret-de-test' } }));
  assert.equal(r.statusCode, 302);
});

test('lien à la racine : redirection vers À propos', async () => {
  const r = await handler(sansMotDePasse('/', { querystring: { acces: 'secret-de-test' } }));
  assert.equal(r.headers.location.value, '/fr/a-propos/');
});

test('code invalide : page de connexion (avec message d’erreur côté page)', async () => {
  const r = await handler(sansMotDePasse('/fr/a-propos/', { querystring: { acces: 'mauvais' } }));
  assert.equal(r.uri, '/connexion.html');
});

test('témoin valide : accès au site', async () => {
  const r = await handler(sansMotDePasse('/fr/annonces/fusion-bdc-edc/', { cookies: { poc_acces: JETON } }));
  assert.equal(r.uri, '/fr/annonces/fusion-bdc-edc/index.html');
});

test('témoin falsifié : page de connexion', async () => {
  assert.equal((await handler(sansMotDePasse('/fr/a-propos/', { cookies: { poc_acces: 'abc' } }))).uri, '/connexion.html');
});

test('API sans code : 401 sans fenêtre', async () => {
  const r = await handler(sansMotDePasse('/api/formulaires/infolettre'));
  assert.equal(r.statusCode, 401);
  assert.equal(r.headers['www-authenticate'], undefined);
});

test('en-tête Basic toujours accepté (scan « Santé du site »)', async () => {
  assert.equal((await handler(requete('/fr/annonces/fusion-bdc-edc/'))).uri, '/fr/annonces/fusion-bdc-edc/index.html');
});

test('page hors test : inchangée, index.html ajouté', async () => {
  assert.equal((await handler(requete('/fr/annonces/fusion-bdc-edc/'))).uri, '/fr/annonces/fusion-bdc-edc/index.html');
});

test('A/B : le témoin collant choisit la variante', async () => {
  const url = '/fr/campagnes/vaughan-transition-electrique/';
  assert.equal((await handler(requete(url, { cookies: { 'bdc_ab_vaughan-accroche': 'b' } }))).uri, '/ab/vaughan-accroche' + url + 'index.html');
  assert.equal((await handler(requete(url, { cookies: { 'bdc_ab_vaughan-accroche': 'a' } }))).uri, url + 'index.html');
});

test('A/B : ?ab= force la variante (vérification), avant le témoin', async () => {
  const url = '/fr/campagnes/vaughan-transition-electrique/';
  const r = await handler(requete(url, { querystring: { ab: 'b' }, cookies: { 'bdc_ab_vaughan-accroche': 'a' } }));
  assert.equal(r.uri, '/ab/vaughan-accroche' + url + 'index.html');
});

test('A/B : nouveau visiteur tiré selon la part de B', async () => {
  const url = '/fr/campagnes/vaughan-transition-electrique/';
  const original = Math.random;
  try {
    Math.random = () => 0.2; // 20 < 50 : B
    assert.equal((await handler(requete(url))).uri, '/ab/vaughan-accroche' + url + 'index.html');
    Math.random = () => 0.8; // 80 ≥ 50 : A
    assert.equal((await handler(requete(url))).uri, url + 'index.html');
  } finally { Math.random = original; }
});

test('A/B : URL sans barre oblique finale reconnue', async () => {
  const r = await handler(requete('/fr/campagnes/vaughan-transition-electrique', { cookies: { 'bdc_ab_vaughan-accroche': 'b' } }));
  assert.equal(r.uri, '/ab/vaughan-accroche/fr/campagnes/vaughan-transition-electrique/index.html');
});

test('A/B combiné à la personnalisation régionale : /ab/<test>/variantes/<centre>/…', async () => {
  const r = await handler(requete('/fr/a-propos/', { headers: { 'cloudfront-viewer-country': { value: 'CA' }, 'cloudfront-viewer-country-region': { value: 'BC' } } }));
  assert.equal(r.uri, '/ab/apropos-test/variantes/burnaby/fr/a-propos/index.html');
});

test('A/B : les fichiers (images, scripts) ne sont jamais réécrits', async () => {
  const r = await handler(requete('/_astro/image.webp', { cookies: { 'bdc_ab_vaughan-accroche': 'b' } }));
  assert.equal(r.uri, '/_astro/image.webp');
});

test('aucun test dans le magasin : rien ne change', async () => {
  const h = await charger({ ...MAGASIN, experiences: undefined });
  assert.equal((await h(requete('/fr/campagnes/vaughan-transition-electrique/'))).uri, '/fr/campagnes/vaughan-transition-electrique/index.html');
});

test('adresse technique cloudfront.net : pas de redirection vers www', async () => {
  const e = requete('/fr/a-propos/', { headers: { host: { value: 'd1abc.cloudfront.net' } } });
  delete e.request.headers.authorization;
  assert.equal((await handler(e)).uri, '/connexion.html');
});

test('domaine nu : redirection vers www', async () => {
  const r = await handler(requete('/fr/a-propos/', { headers: { host: { value: 'pocbdc.info' } } }));
  assert.equal(r.headers.location.value, 'https://www.pocbdc.info/fr/a-propos/');
});
