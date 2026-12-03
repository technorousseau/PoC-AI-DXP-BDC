// Tests de la validation et du relais HubSpot : node --test infra/lambda/formulaires/test.mjs
// Lancés par le workflow Qualité. Ne contactent ni AWS ni HubSpot.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { valider, champsHubspot } from './champs.mjs';

const base = { courriel: ' Test@Exemple.CA ', langue: 'en', page: '/en/campaigns/vaughan-electric-transition/', centre: 'vaughan' };

test('type inconnu : 404', () => {
  assert.equal(valider('autre', base).code, 404);
});

test('courriel invalide : 400', () => {
  assert.equal(valider('infolettre', { ...base, courriel: 'pas-un-courriel' }).code, 400);
});

test('infolettre : seulement le courriel envoyé à HubSpot (formulaire existant inchangé)', () => {
  const { valeurs } = valider('infolettre', { ...base, campagne: 'x', prenom: 'Alex' });
  assert.equal(valeurs.courriel, 'test@exemple.ca');
  assert.equal(valeurs.campagne, undefined);
  assert.deepEqual(champsHubspot('infolettre', valeurs).map((c) => c.name), ['email']);
});

test('campagne : exige un identifiant de campagne valide', () => {
  assert.equal(valider('campagne', base).code, 400);
  assert.equal(valider('campagne', { ...base, campagne: 'Mauvais Nom!' }).code, 400);
});

test('campagne : champs, campagne, langue et centre relayés à HubSpot', () => {
  const { valeurs } = valider('campagne', { ...base, campagne: 'vaughan-transition-electrique', prenom: ' Alex ', entreprise: 'Atelier Exemple', inconnu: 'ignoré' });
  const champs = Object.fromEntries(champsHubspot('campagne', valeurs).map((c) => [c.name, c.value]));
  assert.deepEqual(champs, {
    email: 'test@exemple.ca', firstname: 'Alex', company: 'Atelier Exemple',
    campagne_poc: 'vaughan-transition-electrique', langue_poc: 'en', centre_poc: 'vaughan',
  });
  assert.equal(valeurs.inconnu, undefined);
});

test('centre invalide ramené à « national », langue par défaut « fr »', () => {
  const { valeurs } = valider('campagne', { courriel: 'a@b.ca', campagne: 'essai', centre: '<script>' });
  assert.equal(valeurs.centre, 'national');
  assert.equal(valeurs.langue, 'fr');
});

test('textes tronqués et caractères de contrôle retirés', () => {
  const { valeurs } = valider('campagne', { ...base, campagne: 'essai', nom: 'A\u0007B'.padEnd(500, 'x'), message: 'ligne 1\nligne 2' });
  assert.equal(valeurs.nom.length, 100);
  assert.ok(!valeurs.nom.includes('\u0007'));
  assert.equal(valeurs.message, 'ligne 1\nligne 2');
});
