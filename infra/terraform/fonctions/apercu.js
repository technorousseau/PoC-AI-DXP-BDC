// Fonction CloudFront « aperçu » (viewer-request, runtime cloudfront-js-2.0).
// https://pr-23.apercu.pocbdc.info/fr/a-propos/  ->  objet S3 « pr-23/fr/a-propos/index.html »
// Même mot de passe partagé que le site (clé « auth » du KeyValueStore).
// Pas de personnalisation : l'aperçu montre la version nationale des pages.
import cf from 'cloudfront';

const kvs = cf.kvs('${kvs_id}');

function refuser() {
  return {
    statusCode: 401,
    statusDescription: 'Unauthorized',
    headers: {
      'www-authenticate': { value: 'Basic realm="Apercu BDC", charset="UTF-8"' },
      'cache-control': { value: 'no-store' },
    },
  };
}

async function handler(event) {
  const req = event.request;
  let attendu = null;
  try { attendu = await kvs.get('auth'); } catch (e) { attendu = null; }
  const recu = req.headers.authorization ? req.headers.authorization.value : '';
  if (!attendu || recu !== 'Basic ' + attendu) return refuser();

  const hote = req.headers.host ? req.headers.host.value : '';
  const m = /^(pr-\d+)\.apercu\./.exec(hote);
  if (!m) return { statusCode: 404, statusDescription: 'Not Found' };

  let uri = req.uri;
  if (uri === '/' || uri === '') {
    return { statusCode: 302, statusDescription: 'Found', headers: { location: { value: '/fr/a-propos/' } } };
  }
  if (uri.endsWith('/')) uri += 'index.html';
  else if (uri.indexOf('.', uri.lastIndexOf('/')) === -1) uri += '/index.html';
  req.uri = '/' + m[1] + uri;
  return req;
}
