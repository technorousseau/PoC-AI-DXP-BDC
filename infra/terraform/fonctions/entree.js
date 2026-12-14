// Fonction CloudFront « entrée » (viewer-request, runtime cloudfront-js-2.0).
// 1. Protège le site par un code d'accès partagé (ADR 0033) : page de connexion du site
//    (pas de fenêtre du navigateur, bloquée par certains réseaux d'entreprise), lien
//    ?acces=<code>, témoin poc_acces de 30 jours. L'en-tête HTTP Basic reste accepté
//    pour les scripts (scan « Santé du site »), mais n'est plus demandé.
// 2. Redirige la racine et le domaine nu vers https://www.pocbdc.info/fr/a-propos/.
// 3. Personnalise à la périphérie : choisit la variante régionale d'une page
//    selon l'ordre de priorité du cahier (section 4.1), sans JavaScript client :
//      1) choix explicite (témoin bdc_centre)  2) témoin d'intérêts (à venir)
//      3) géolocalisation CloudFront           4) version nationale
// 4. Tests A/B (ADR 0004) : envoie une part des visiteurs vers la variante B
//    (/ab/<test>/…), de façon collante grâce au témoin bdc_ab_<test> posé par la page.
// 5. Ajoute index.html aux URL de répertoire (S3 via OAC ne le fait pas),
//    sauf pour l'API des formulaires (/api/…).
// Les données (identifiants, centres, correspondances) vivent dans KeyValueStore,
// modifiables sans redéployer la fonction.
import cf from 'cloudfront';
import crypto from 'crypto';

// L'identifiant du KeyValueStore est injecté par Terraform (templatefile) :
// cf.kvs() exige l'identifiant du magasin associé.
const kvs = cf.kvs('${kvs_id}');

async function lire(cle, defaut) {
  let valeur = defaut;
  try { valeur = await kvs.get(cle); } catch (e) { valeur = defaut; }
  return valeur;
}

// « Richmond Hill » ou « Richmond%20Hill » → « richmond-hill » (mêmes clés que Terraform).
function normaliserVille(v) {
  let texte = v;
  try { texte = decodeURIComponent(v); } catch (e) { texte = v; }
  return texte.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

// Jeton du témoin : empreinte du mot de passe (le témoin ne contient jamais le code lui-même).
function jeton(attendu) {
  return crypto.createHash('sha256').update('poc-acces:' + attendu).digest('hex');
}

// Code saisi ou reçu dans le lien = mot de passe de SITE_IDENTIFIANTS (« utilisateur:motdepasse »).
// CloudFront donne la chaîne de requête telle quelle (encodée) : « ] » arrive en « %5D »,
// l'espace en « + ». On décode avant de comparer. Le code complet « utilisateur:motdepasse »
// est aussi accepté.
function codeValide(brut, attendu) {
  let code = brut;
  try { code = decodeURIComponent(brut.replace(/\+/g, ' ')); } catch (e) { code = brut; }
  const id = Buffer.from(attendu, 'base64').toString('utf8');
  return code.length > 0 && (code === id.slice(id.indexOf(':') + 1) || code === id);
}

function rediriger(url) {
  return { statusCode: 302, statusDescription: 'Found', headers: { location: { value: url }, 'cache-control': { value: 'no-store' } } };
}

async function handler(event) {
  const req = event.request;
  const hote = req.headers.host ? req.headers.host.value : '';

  // 1. Domaine canonique d'abord : le navigateur ne demande le mot de passe qu'une
  //    fois, sur www (les identifiants Basic sont mémorisés par domaine).
  //    L'adresse technique d'Amazon (dxxxx.cloudfront.net) reste utilisable telle quelle :
  //    certains réseaux d'entreprise bloquent pocbdc.info mais laissent passer cloudfront.net.
  if (hote && !hote.startsWith('www.') && !hote.endsWith('.cloudfront.net')) return rediriger('https://www.' + hote + req.uri);

  // 2. Code d'accès partagé, puis racine
  const attendu = await lire('auth', null);
  if (!attendu) return { statusCode: 503, statusDescription: 'Service Unavailable' };
  const cle = jeton(attendu);
  const aller = req.uri === '/' || req.uri === '' ? '/fr/a-propos/' : req.uri;
  const code = req.querystring.acces ? req.querystring.acces.value : null;
  if (code !== null && codeValide(code, attendu)) {
    // Lien d'accès ou formulaire de connexion : témoin de 30 jours, puis adresse propre.
    const r = rediriger(aller);
    r.cookies = { poc_acces: { value: cle, attributes: 'Path=/; Max-Age=2592000; Secure; HttpOnly; SameSite=Lax' } };
    return r;
  }
  const recu = req.headers.authorization ? req.headers.authorization.value : '';
  const temoin = req.cookies.poc_acces ? req.cookies.poc_acces.value : '';
  if (temoin !== cle && recu !== 'Basic ' + attendu) {
    if (req.uri.startsWith('/api/')) return { statusCode: 401, statusDescription: 'Unauthorized', headers: { 'cache-control': { value: 'no-store' } } };
    // Page de connexion statique (sans police ni image du kit), servie à l'adresse demandée.
    req.uri = '/connexion.html';
    return req;
  }
  if (aller !== req.uri) return rediriger(aller);

  // L'API des formulaires (/api/…) passe telle quelle : ni variante ni index.html.
  if (req.uri.startsWith('/api/')) {
    delete req.headers.authorization;
    return req;
  }

  const demande = req.uri;

  // 3. Personnalisation régionale
  // Le moteur CloudFront refuse « await » dans les arguments d'un appel : lire d'abord.
  const pagesBrut = await lire('pages_regionales', '[]');
  const pages = JSON.parse(pagesBrut);
  if (pages.indexOf(req.uri) !== -1) {
    const centresBrut = await lire('centres', '[]');
    const centres = JSON.parse(centresBrut);
    let centre = null;
    const temoin = req.cookies.bdc_centre ? req.cookies.bdc_centre.value : null;
    // 1) Choix explicite : un centre pilote, ou « national » pour ne jamais personnaliser.
    if (temoin === 'national') centre = 'national';
    else if (temoin && centres.indexOf(temoin) !== -1) centre = temoin;
    // 3) Géolocalisation : d'abord la ville (plusieurs centres dans une province),
    //    puis la province.
    if (!centre) {
      const pays = req.headers['cloudfront-viewer-country'];
      const region = req.headers['cloudfront-viewer-country-region'];
      const ville = req.headers['cloudfront-viewer-city'];
      if (pays && region) {
        const prefixe = pays.value + '-' + region.value;
        let c = null;
        if (ville) c = await lire('ville:' + prefixe + ':' + normaliserVille(ville.value), null);
        if (!c) c = await lire('geo:' + prefixe, null);
        if (c && centres.indexOf(c) !== -1) centre = c;
      }
    }
    if (centre === 'national') centre = null;
    if (centre) req.uri = '/variantes/' + centre + req.uri;
  }

  // 4. Tests A/B : seulement pour les pages (pas les fichiers), d'après l'URL demandée.
  if (demande.lastIndexOf('.') < demande.lastIndexOf('/')) {
    const url = demande.endsWith('/') ? demande : demande + '/';
    const testsBrut = await lire('experiences', '[]');
    const tests = JSON.parse(testsBrut);
    for (let i = 0; i < tests.length; i++) {
      const t = tests[i];
      if (t.u.indexOf(url) === -1) continue;
      // Ordre : ?ab=a|b (vérification, aperçu) > témoin collant > tirage selon la part de B.
      const force = req.querystring.ab ? req.querystring.ab.value : null;
      const temoin = req.cookies['bdc_ab_' + t.c] ? req.cookies['bdc_ab_' + t.c].value : null;
      let v = null;
      if (force === 'a' || force === 'b') v = force;
      else if (temoin === 'a' || temoin === 'b') v = temoin;
      else v = Math.random() * 100 < t.p ? 'b' : 'a';
      if (v === 'b') req.uri = '/ab/' + t.c + req.uri;
      break; // un seul test par page
    }
  }

  // 5. Fichier index
  if (req.uri.endsWith('/')) req.uri += 'index.html';
  else if (req.uri.lastIndexOf('.') < req.uri.lastIndexOf('/')) req.uri += '/index.html';

  delete req.headers.authorization; // ne pas transmettre le mot de passe à l'origine
  return req;
}
