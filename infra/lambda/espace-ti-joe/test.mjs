// Tests de la Lambda espace-ti-joe : node --test infra/lambda/espace-ti-joe/
// Lancés par le workflow Qualité. Ne contactent ni AWS ni GitHub.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { generateKeyPairSync, createSign } from 'node:crypto';
import {
  verifierJeton, extraireBranche, extrairePropositionPR, etatSuivi, resume, etatControles, corpsTicket, corpsReponse, reponseEnAttente,
} from './index.mjs';

// Commentaire réel de Ti-Joe (ticket #2), avec sa branche et son lien « Create PR ».
const suivi = readFileSync(new URL('./suivi-exemple.md', import.meta.url), 'utf8');

test('lit la branche et la PR proposée dans le commentaire de Ti-Joe', () => {
  assert.equal(extraireBranche(suivi), 'claude/issue-2-20261202-0236');
  const prop = extrairePropositionPR(suivi);
  assert.equal(prop.titre, 'Mettre à jour les accès en attente');
  assert.ok(prop.corps.length > 20);
  assert.equal(etatSuivi(suivi), 'termine');
});

test('états du suivi', () => {
  assert.equal(etatSuivi(undefined), 'en_file');
  assert.equal(etatSuivi('Claude is working… <img src="x">'), 'en_cours');
  assert.equal(etatSuivi('**Claude encountered an error after 3s**'), 'echec');
});

test('le résumé enlève l\'en-tête, les images et les liens', () => {
  const r = resume(suivi);
  assert.ok(!r.includes('https://'));
  assert.ok(!r.includes('<img'));
  assert.ok(r.includes('Clé API Anthropic'));
});

test('contrôles : verts seulement si tout est terminé et réussi', () => {
  assert.equal(etatControles([]), 'en_cours');
  assert.equal(etatControles([{ status: 'in_progress' }]), 'en_cours');
  assert.equal(etatControles([{ status: 'completed', conclusion: 'failure' }]), 'echec');
  assert.equal(etatControles([{ status: 'completed', conclusion: 'success' }, { status: 'completed', conclusion: 'skipped' }]), 'ok');
});

test('le ticket mentionne @ti-joe et ne contient aucun courriel', () => {
  const c = corpsTicket({ texte: 'Lance une campagne\npour Vaughan', langue: 'fr', ref: 'abc12345' });
  assert.ok(c.startsWith('@ti-joe'));
  assert.ok(c.includes('> pour Vaughan'));
  assert.ok(!/@[\w.-]+\.\w+/.test(c));
});

test('vérification du jeton Cognito', async () => {
  const { privateKey, publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
  const jwk = { ...publicKey.export({ format: 'jwk' }), kid: 'k1', alg: 'RS256' };
  const signer = (charge, kid = 'k1') => {
    const h = Buffer.from(JSON.stringify({ alg: 'RS256', kid })).toString('base64url');
    const p = Buffer.from(JSON.stringify(charge)).toString('base64url');
    const s = createSign('RSA-SHA256').update(`${h}.${p}`).sign(privateKey).toString('base64url');
    return `${h}.${p}.${s}`;
  };
  const opts = { listeCles: async () => [jwk], iss: 'https://emetteur', client: 'client1', maintenant: 1000 };
  const bon = { iss: 'https://emetteur', aud: 'client1', token_use: 'id', exp: 2000, sub: 's1', email: 'a@b.c', 'cognito:groups': ['publieurs'] };
  assert.deepEqual(await verifierJeton(signer(bon), opts), { sub: 's1', courriel: 'a@b.c', groupes: ['publieurs'] });
  assert.equal(await verifierJeton(signer({ ...bon, exp: 500 }), opts), null, 'expiré');
  assert.equal(await verifierJeton(signer({ ...bon, aud: 'autre' }), opts), null, 'mauvaise audience');
  assert.equal(await verifierJeton(signer({ ...bon, token_use: 'access' }), opts), null, "jeton d'accès");
  assert.equal(await verifierJeton(signer(bon, 'k2'), opts), null, 'clé inconnue');
  const [h, , s] = signer(bon).split('.');
  const falsifie = Buffer.from(JSON.stringify({ ...bon, 'cognito:groups': ['approbateurs'] })).toString('base64url');
  assert.equal(await verifierJeton(`${h}.${falsifie}.${s}`, opts), null, 'charge modifiée');
  assert.equal(await verifierJeton('n.importe.quoi', opts), null);
  assert.equal(await verifierJeton(undefined, opts), null);
});

test('la réponse de l\'invité relance Ti-Joe dans le même ticket', () => {
  const c = corpsReponse({ texte: 'Cherche dans Statistique Canada.\nAngle : flottes.', langue: 'fr', ref: 'abc' });
  assert.ok(c.startsWith('@ti-joe'));
  assert.ok(c.includes('> Angle : flottes.'));
  assert.ok(!/@[\w.-]+\.\w+/.test(c));
  const bot = { user: { type: 'Bot', login: 'claude[bot]' }, body: 'Claude finished' };
  const invite = { user: { type: 'User', login: 'technorousseau' }, body: c };
  assert.equal(reponseEnAttente([invite, bot]), false, 'ticket initial puis suivi');
  assert.equal(reponseEnAttente([bot, invite]), true, 'réponse pas encore prise');
  assert.equal(reponseEnAttente([bot, invite, bot]), false, 'Ti-Joe a repris');
});
