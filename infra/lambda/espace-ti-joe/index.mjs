// Lambda « espace-ti-joe » : API de la page /fr/ti-joe/ et /en/ti-joe/ (ADR 0012).
//
// - L'invité se connecte avec son compte Cognito; la page envoie son jeton d'identité
//   dans l'en-tête « x-jeton-ti-joe » (l'en-tête Authorization porte déjà le mot de
//   passe partagé du site). Le jeton est vérifié ici (signature, émetteur, audience).
// - Une demande devient un ticket GitHub qui mentionne @ti-joe : le workflow Ti-Joe
//   (plafonds de coût de l'ADR 0013) prépare les changements sur une branche.
// - Quand Ti-Joe a fini, cette API ouvre la PR (un jeton personnel déclenche les
//   contrôles et l'aperçu), puis l'affiche avec son lien d'aperçu.
// - Un membre du groupe « approbateurs » peut « Approuver et publier » : la PR est
//   fusionnée seulement si tous ses contrôles sont verts. Chaque demande et chaque
//   approbation est consignée dans DynamoDB (qui, quand, quoi).
// Le dépôt est public : aucun nom ni courriel d'invité n'est écrit dans GitHub.
import { createPublicKey, verify, randomUUID } from 'node:crypto';

const REGION = process.env.AWS_REGION ?? 'ca-central-1';
const TABLE = process.env.TABLE;
const POOL_ID = process.env.POOL_ID;
const CLIENT_ID = process.env.CLIENT_ID;
const DEPOT = process.env.DEPOT; // « proprietaire/depot »
const PARAM_JETON = process.env.PARAM_JETON;
const DOMAINE = process.env.DOMAINE ?? 'pocbdc.info';
const QUOTA_PERSONNE = Number(process.env.QUOTA_PERSONNE ?? 10);
const QUOTA_GLOBAL = Number(process.env.QUOTA_GLOBAL ?? 30);
const COGNITO_DOMAINE = process.env.COGNITO_DOMAINE ?? '';
const ETIQUETTE = 'espace-ti-joe';
const ISS = `https://cognito-idp.${REGION}.amazonaws.com/${POOL_ID}`;

// Le SDK AWS est fourni par l'environnement Lambda : chargé à la demande pour que les
// tests (node --test) tournent sans lui.
let ddbClient, D;
async function dynamo(commande, entree) {
  if (!ddbClient) {
    D = await import('@aws-sdk/client-dynamodb');
    ddbClient = new D.DynamoDBClient({});
  }
  return ddbClient.send(new D[commande](entree));
}

function reponse(code, corps) {
  return { statusCode: code, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' }, body: JSON.stringify(corps) };
}

// ---------- Jeton d'identité Cognito ----------
let jwks;
async function cles() {
  if (!jwks) {
    const r = await fetch(`${ISS}/.well-known/jwks.json`);
    jwks = (await r.json()).keys;
  }
  return jwks;
}

function decoder(partie) {
  return JSON.parse(Buffer.from(partie, 'base64url').toString('utf8'));
}

/** Retourne { sub, courriel, groupes } si le jeton est valide, sinon null. */
export async function verifierJeton(jeton, { listeCles = cles, iss = ISS, client = CLIENT_ID, maintenant = Date.now() / 1000 } = {}) {
  try {
    const [h, p, s] = String(jeton ?? '').split('.');
    if (!h || !p || !s) return null;
    const entete = decoder(h);
    const charge = decoder(p);
    if (entete.alg !== 'RS256') return null;
    const jwk = (await listeCles()).find((k) => k.kid === entete.kid);
    if (!jwk) return null;
    const ok = verify('RSA-SHA256', Buffer.from(`${h}.${p}`), createPublicKey({ key: jwk, format: 'jwk' }), Buffer.from(s, 'base64url'));
    if (!ok) return null;
    if (charge.iss !== iss || charge.aud !== client || charge.token_use !== 'id' || !(charge.exp > maintenant)) return null;
    return { sub: charge.sub, courriel: charge.email ?? '', groupes: charge['cognito:groups'] ?? [] };
  } catch {
    return null;
  }
}

// ---------- GitHub ----------
let jetonGithub;
async function github(chemin, options = {}) {
  if (!jetonGithub) {
    const { SSMClient, GetParameterCommand } = await import('@aws-sdk/client-ssm');
    const r = await new SSMClient({}).send(new GetParameterCommand({ Name: PARAM_JETON, WithDecryption: true }));
    jetonGithub = r.Parameter.Value;
  }
  const r = await fetch(`https://api.github.com${chemin}`, {
    ...options,
    headers: {
      authorization: `Bearer ${jetonGithub}`,
      accept: 'application/vnd.github+json',
      'user-agent': 'espace-ti-joe',
      'x-github-api-version': '2022-11-28',
      ...(options.body ? { 'content-type': 'application/json' } : {}),
    },
  });
  const texte = await r.text();
  const donnees = texte ? JSON.parse(texte) : null;
  if (!r.ok) throw Object.assign(new Error(`GitHub ${r.status} ${chemin}`), { statut: r.status, donnees });
  return donnees;
}

/** Corps du ticket confié à Ti-Joe. Aucun renseignement personnel (dépôt public). */
export function corpsTicket({ texte, langue, ref }) {
  const cite = texte.split('\n').map((l) => `> ${l}`).join('\n');
  return [
    '@ti-joe',
    '',
    `Demande reçue dans l'Espace Ti-Joe (réf. ${ref}, langue de l'invité : ${langue}).`,
    '',
    cite,
    '',
    'Consignes : suis CLAUDE.md et la compétence adaptée (souvent `publier-page`). Fais les changements',
    'en français et en anglais sur ta branche. Ne fusionne pas : un approbateur publiera depuis',
    "l'Espace Ti-Joe après avoir vu l'aperçu. Si la demande est incomplète ou sort des règles, ne change",
    'rien et explique pourquoi. Termine ton commentaire par un court résumé pour la personne qui a fait',
    'la demande, avec les adresses des pages modifiées (ex. `/fr/campagnes/…/`).',
  ].join('\n');
}

/** Réponse de l'invité à une question de Ti-Joe, dans le même ticket. */
export function corpsReponse({ texte, langue, ref }) {
  const cite = texte.split('\n').map((l) => `> ${l}`).join('\n');
  return [
    '@ti-joe',
    '',
    `Réponse reçue dans l'Espace Ti-Joe (réf. ${ref}, langue de l'invité : ${langue}), à la suite de ton dernier commentaire.`,
    '',
    cite,
    '',
    'Reprends la demande initiale de ce ticket avec ces précisions, selon les mêmes consignes.',
    'Termine ton commentaire par un court résumé pour la personne qui a fait la demande.',
  ].join('\n');
}

/** Ti-Joe n'a pas encore pris la dernière réponse (commentaire @ti-joe d'une personne après son suivi). */
export function reponseEnAttente(commentaires) {
  const dernier = commentaires.findLastIndex(estTiJoe);
  return commentaires.slice(dernier + 1).some((c) => !estTiJoe(c) && /@ti-joe/.test(c.body ?? ''));
}

/** Branche de travail de Ti-Joe, lue dans son commentaire de suivi. */
export function extraireBranche(corps) {
  const m = /\/tree\/(claude\/issue-\d+-[\w.-]+)/.exec(corps ?? '');
  return m ? m[1] : null;
}

/** Titre et corps proposés par Ti-Joe dans son lien « Create PR ». */
export function extrairePropositionPR(corps) {
  const m = /\/compare\/[^\s)]*\?quick_pull=1([^\s)]*)/.exec(corps ?? '');
  if (!m) return null;
  const params = new URLSearchParams(m[1].replace(/^&/, ''));
  return { titre: params.get('title') ?? '', corps: params.get('body') ?? '' };
}

/** État du commentaire de suivi de Ti-Joe. */
export function etatSuivi(corps) {
  if (!corps) return 'en_file';
  if (/encountered an error|a rencontré une erreur/i.test(corps)) return 'echec';
  if (/finished|a terminé/i.test(corps)) return 'termine';
  return 'en_cours';
}

/** Texte lisible du commentaire de Ti-Joe (sans l'en-tête technique ni les liens). */
export function resume(corps) {
  if (!corps) return '';
  let t = corps.split(/\n---+\n/).slice(1).join('\n') || corps;
  t = t
    .replace(/<img[^>]*>/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/<\/?[^>]+>/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
  return t.length > 1500 ? t.slice(0, 1500) + '…' : t;
}

function estTiJoe(c) {
  return c.user?.type === 'Bot' && /^claude/.test(c.user?.login ?? '');
}

export function lienApercu(pr) {
  return `https://pr-${pr}.apercu.${DOMAINE}/`;
}

/** État des contrôles d'un commit : 'ok', 'en_cours' ou 'echec'. */
export function etatControles(runs) {
  if (!runs.length) return 'en_cours';
  if (runs.some((r) => r.status !== 'completed')) return 'en_cours';
  if (runs.some((r) => !['success', 'neutral', 'skipped'].includes(r.conclusion))) return 'echec';
  return 'ok';
}

async function suiviDemande(numero, { creerPR = true } = {}) {
  const commentaires = await github(`/repos/${DEPOT}/issues/${numero}/comments?per_page=50`);
  const suivi = commentaires.filter(estTiJoe).at(-1)?.body;
  const etat = reponseEnAttente(commentaires) ? 'en_file' : etatSuivi(suivi);
  const info = { numero, etat, message: resume(suivi) };
  if (etat !== 'termine') return info;

  const branche = extraireBranche(suivi);
  if (!branche) return { ...info, etat: 'repondu' }; // Ti-Joe a répondu sans rien changer
  const [proprietaire] = DEPOT.split('/');
  let [pr] = await github(`/repos/${DEPOT}/pulls?state=all&head=${encodeURIComponent(`${proprietaire}:${branche}`)}`);
  if (!pr && creerPR) {
    const prop = extrairePropositionPR(suivi) ?? { titre: `Demande de l'Espace Ti-Joe (#${numero})`, corps: '' };
    pr = await github(`/repos/${DEPOT}/pulls`, {
      method: 'POST',
      body: JSON.stringify({
        title: prop.titre || `Demande de l'Espace Ti-Joe (#${numero})`,
        head: branche,
        base: 'main',
        body: `${prop.corps}\n\nCloses #${numero}\n\n_Demande faite dans l'Espace Ti-Joe. Le lien d'aperçu est ajouté en commentaire par le workflow Aperçu. Publication par un approbateur seulement._`,
      }),
    });
    await github(`/repos/${DEPOT}/issues/${pr.number}/labels`, { method: 'POST', body: JSON.stringify({ labels: [ETIQUETTE] }) }).catch(() => {});
  }
  if (!pr) return { ...info, etat: 'repondu' };

  const base = { ...info, pr: pr.number, lienPR: pr.html_url, apercu: lienApercu(pr.number), titre: pr.title };
  if (pr.merged_at) return { ...base, etat: 'publie' };
  if (pr.state === 'closed') return { ...base, etat: 'refuse' };
  const { check_runs: runs } = await github(`/repos/${DEPOT}/commits/${pr.head.sha}/check-runs?per_page=50`);
  return { ...base, etat: 'pret', controles: etatControles(runs) };
}

// ---------- Journal et quotas (DynamoDB) ----------
function aujourdhui() {
  return new Date().toISOString().slice(0, 10);
}

async function compterDemandes(utilisateur) {
  const r = await dynamo('QueryCommand', {
    TableName: TABLE,
    KeyConditionExpression: 'utilisateur = :u AND begins_with(horodatage, :j)',
    FilterExpression: '#t IN (:d, :r)',
    ExpressionAttributeNames: { '#t': 'type' },
    ExpressionAttributeValues: { ':u': { S: utilisateur }, ':j': { S: aujourdhui() }, ':d': { S: 'demande' }, ':r': { S: 'reponse' } },
    Select: 'COUNT',
  });
  return r.Count ?? 0;
}

async function demandesRecentes({ utilisateur } = {}) {
  const valeurs = { ':d': { S: 'demande' } };
  let r;
  if (utilisateur) {
    r = await dynamo('QueryCommand', {
      TableName: TABLE,
      KeyConditionExpression: 'utilisateur = :u',
      FilterExpression: '#t = :d',
      ExpressionAttributeNames: { '#t': 'type' },
      ExpressionAttributeValues: { ...valeurs, ':u': { S: utilisateur } },
      ScanIndexForward: false,
      Limit: 50,
    });
  } else {
    // Petite table de démonstration : un balayage suffit (voir ADR 0012).
    r = await dynamo('ScanCommand', {
      TableName: TABLE,
      FilterExpression: '#t = :d',
      ExpressionAttributeNames: { '#t': 'type' },
      ExpressionAttributeValues: valeurs,
    });
  }
  return (r.Items ?? [])
    .map((i) => ({ numero: Number(i.numero.N), texte: i.texte.S, horodatage: i.horodatage.S, courriel: i.courriel?.S ?? '', utilisateur: i.utilisateur.S }))
    .sort((a, b) => b.horodatage.localeCompare(a.horodatage));
}

async function compterDemandesGlobal() {
  const r = await dynamo('ScanCommand', {
    TableName: TABLE,
    FilterExpression: '#t IN (:d, :r) AND begins_with(horodatage, :j)',
    ExpressionAttributeNames: { '#t': 'type' },
    ExpressionAttributeValues: { ':d': { S: 'demande' }, ':r': { S: 'reponse' }, ':j': { S: aujourdhui() } },
    Select: 'COUNT',
  });
  return r.Count ?? 0;
}

async function consigner(item) {
  const attributs = {};
  for (const [k, v] of Object.entries(item)) attributs[k] = typeof v === 'number' ? { N: String(v) } : { S: String(v) };
  await dynamo('PutItemCommand', { TableName: TABLE, Item: attributs });
}

// ---------- Routes ----------
const peutDemander = (u) => u.groupes.includes('publieurs') || u.groupes.includes('approbateurs');
const peutApprouver = (u) => u.groupes.includes('approbateurs');

async function moi(u) {
  const utilisees = await compterDemandes(u.sub);
  return reponse(200, {
    courriel: u.courriel,
    peutDemander: peutDemander(u),
    peutApprouver: peutApprouver(u),
    quota: QUOTA_PERSONNE,
    restantes: Math.max(0, QUOTA_PERSONNE - utilisees),
  });
}

async function lister(u) {
  // Les approbateurs voient toutes les demandes; les autres, seulement les leurs.
  const demandes = (await demandesRecentes(peutApprouver(u) ? {} : { utilisateur: u.sub })).slice(0, 10);
  const resultats = await Promise.all(demandes.map(async (d) => {
    let suivi;
    try { suivi = await suiviDemande(d.numero); } catch (e) { console.error(e); suivi = { numero: d.numero, etat: 'inconnu' }; }
    return {
      ...suivi,
      texte: d.texte,
      horodatage: d.horodatage,
      demandeur: d.utilisateur === u.sub ? 'vous' : d.courriel,
    };
  }));
  return reponse(200, { demandes: resultats });
}

async function creer(u, corps) {
  if (!peutDemander(u)) return reponse(403, { erreur: 'droits' });
  const texte = String(corps.texte ?? '').trim();
  const langue = corps.langue === 'en' ? 'en' : 'fr';
  if (texte.length < 10 || texte.length > 2000) return reponse(400, { erreur: 'longueur' });
  if ((await compterDemandes(u.sub)) >= QUOTA_PERSONNE) return reponse(429, { erreur: 'quota' });
  if ((await compterDemandesGlobal()) >= QUOTA_GLOBAL) return reponse(429, { erreur: 'quota_global' });

  const ref = randomUUID().slice(0, 8);
  const titre = `Espace Ti-Joe : ${texte.replace(/\s+/g, ' ').slice(0, 70)}${texte.length > 70 ? '…' : ''}`;
  const ticket = await github(`/repos/${DEPOT}/issues`, {
    method: 'POST',
    body: JSON.stringify({ title: titre, body: corpsTicket({ texte, langue, ref }), labels: [ETIQUETTE] }),
  });
  // GitHub peut ignorer « labels » à la création selon les droits du jeton : on la pose à part.
  if (!(ticket.labels ?? []).some((l) => l.name === ETIQUETTE)) {
    await github(`/repos/${DEPOT}/issues/${ticket.number}/labels`, { method: 'POST', body: JSON.stringify({ labels: [ETIQUETTE] }) })
      .catch((e) => console.error('Étiquette non posée', e.message));
  }
  await consigner({ utilisateur: u.sub, horodatage: new Date().toISOString(), type: 'demande', numero: ticket.number, texte, courriel: u.courriel, langue, ref });
  return reponse(201, { numero: ticket.number, etat: 'en_file' });
}

// Répondre à une question de Ti-Joe : nouveau commentaire @ti-joe dans le même ticket.
// Compte dans le quota (chaque réponse relance Ti-Joe).
async function repondre(u, numero, corps) {
  if (!peutDemander(u)) return reponse(403, { erreur: 'droits' });
  const texte = String(corps.texte ?? '').trim();
  const langue = corps.langue === 'en' ? 'en' : 'fr';
  if (texte.length < 2 || texte.length > 2000) return reponse(400, { erreur: 'longueur' });
  const demande = (await demandesRecentes()).find((d) => d.numero === numero);
  if (!demande) return reponse(404, { erreur: 'introuvable' });
  if (demande.utilisateur !== u.sub && !peutApprouver(u)) return reponse(403, { erreur: 'droits' });
  const suivi = await suiviDemande(numero, { creerPR: false });
  if (!['repondu', 'echec'].includes(suivi.etat)) return reponse(409, { erreur: 'pas_question', etat: suivi.etat });
  if ((await compterDemandes(u.sub)) >= QUOTA_PERSONNE) return reponse(429, { erreur: 'quota' });
  if ((await compterDemandesGlobal()) >= QUOTA_GLOBAL) return reponse(429, { erreur: 'quota_global' });

  const ref = randomUUID().slice(0, 8);
  await github(`/repos/${DEPOT}/issues/${numero}/comments`, {
    method: 'POST',
    body: JSON.stringify({ body: corpsReponse({ texte, langue, ref }) }),
  });
  await consigner({ utilisateur: u.sub, horodatage: new Date().toISOString(), type: 'reponse', numero, texte, courriel: u.courriel, langue, ref });
  return reponse(201, { numero, etat: 'en_file' });
}

async function approuver(u, numero) {
  if (!peutApprouver(u)) return reponse(403, { erreur: 'droits' });
  // Seules les demandes faites dans l'Espace (consignées dans DynamoDB) peuvent être publiées ici.
  if (!(await demandesRecentes()).some((d) => d.numero === numero)) return reponse(404, { erreur: 'introuvable' });
  const suivi = await suiviDemande(numero, { creerPR: false });
  if (suivi.etat !== 'pret') return reponse(409, { erreur: 'pas_pret', etat: suivi.etat });
  if (suivi.controles !== 'ok') return reponse(409, { erreur: 'controles', controles: suivi.controles });

  const ref = randomUUID().slice(0, 8);
  await github(`/repos/${DEPOT}/pulls/${suivi.pr}/merge`, {
    method: 'PUT',
    body: JSON.stringify({ merge_method: 'squash', commit_title: `${suivi.titre} (#${suivi.pr})` }),
  });
  await consigner({ utilisateur: u.sub, horodatage: new Date().toISOString(), type: 'approbation', numero, pr: suivi.pr, courriel: u.courriel, ref });
  await github(`/repos/${DEPOT}/issues/${suivi.pr}/comments`, {
    method: 'POST',
    body: JSON.stringify({ body: `Approuvé et publié depuis l'Espace Ti-Joe par un membre du groupe « approbateurs » (journal, réf. ${ref}). La mise en ligne suit dans le workflow Déploiement.` }),
  }).catch(() => {});
  return reponse(200, { pr: suivi.pr, etat: 'publie' });
}

export async function handler(event) {
  const methode = event.requestContext?.http?.method;
  const chemin = event.rawPath ?? '';
  // Réglages publics de connexion (aucun secret : client Cognito sans secret, PKCE).
  if (methode === 'GET' && chemin === '/api/ti-joe/config') return reponse(200, { domaine: COGNITO_DOMAINE, clientId: CLIENT_ID });
  const u = await verifierJeton(event.headers?.['x-jeton-ti-joe']);
  if (!u) return reponse(401, { erreur: 'connexion' });
  try {
    if (methode === 'GET' && chemin === '/api/ti-joe/moi') return await moi(u);
    if (methode === 'GET' && chemin === '/api/ti-joe/demandes') return await lister(u);
    if (methode === 'POST' && chemin === '/api/ti-joe/demandes') {
      let corps = {};
      try { corps = JSON.parse(event.isBase64Encoded ? Buffer.from(event.body, 'base64').toString() : event.body || '{}'); } catch { return reponse(400, { erreur: 'json' }); }
      return await creer(u, corps);
    }
    const r = /^\/api\/ti-joe\/demandes\/(\d+)\/repondre$/.exec(chemin);
    if (methode === 'POST' && r) {
      let corps = {};
      try { corps = JSON.parse(event.isBase64Encoded ? Buffer.from(event.body, 'base64').toString() : event.body || '{}'); } catch { return reponse(400, { erreur: 'json' }); }
      return await repondre(u, Number(r[1]), corps);
    }
    const m = /^\/api\/ti-joe\/demandes\/(\d+)\/approuver$/.exec(chemin);
    if (methode === 'POST' && m) return await approuver(u, Number(m[1]));
    return reponse(404, { erreur: 'route' });
  } catch (e) {
    // Journal CloudWatch : cause précise (ex. « GitHub 403 … Resource not accessible »), sans jeton.
    console.error(e.message, e.donnees?.message ?? '');
    return reponse(502, { erreur: 'service' });
  }
}
