// Fonction CloudFront « entrée » (viewer-request, runtime cloudfront-js-2.0).
// 1. Protège le site par mot de passe partagé (authentification HTTP Basic).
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

function refuser() {
  return {
    statusCode: 401,
    statusDescription: 'Unauthorized',
    headers: {
      'www-authenticate': { value: 'Basic realm="Prototype BDC", charset="UTF-8"' },
      'cache-control': { value: 'no-store' },
    },
  };
}

function rediriger(url) {
  return { statusCode: 302, statusDescription: 'Found', headers: { location: { value: url }, 'cache-control': { value: 'no-store' } } };
}

async function handler(event) {
  const req = event.request;
  const hote = req.headers.host ? req.headers.host.value : '';

  // 1. Domaine canonique d'abord : le navigateur ne demande le mot de passe qu'une
  //    fois, sur www (les identifiants Basic sont mémorisés par domaine).
  if (hote && !hote.startsWith('www.')) return rediriger('https://www.' + hote + req.uri);

  // 2. Mot de passe partagé, puis racine
  const attendu = await lire('auth', null);
  const recu = req.headers.authorization ? req.headers.authorization.value : '';
  if (!attendu || recu !== 'Basic ' + attendu) return refuser();
  if (req.uri === '/' || req.uri === '') return rediriger('/fr/a-propos/');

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
