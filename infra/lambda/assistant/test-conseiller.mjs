// Tests des heures d'ouverture du clavardage humain : node --test infra/lambda/assistant/test-conseiller.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { horaire } from './conseiller.mjs';

const geo = (region) => ({ 'cloudfront-viewer-country': 'CA', 'cloudfront-viewer-country-region': region });
// Fuseaux stables choisis pour les tests (sans changement d'heure prévu) : Regina (UTC-6 toute l'année).
// Mercredi 16 décembre 2026, 15 h 30 à Toronto (UTC-5).
const mercredi1530Est = new Date('2026-12-16T20:30:00Z');

test('ouvert de 8 h à 16 h, heure locale de la province', () => {
  assert.equal(horaire(geo('ON'), mercredi1530Est).ouvert, true);
  assert.equal(horaire(geo('SK'), new Date('2026-12-16T14:00:00Z')).ouvert, true); // 8 h à Regina
  assert.equal(horaire(geo('SK'), new Date('2026-12-16T13:59:00Z')).ouvert, false); // 7 h 59
  assert.equal(horaire(geo('ON'), new Date('2026-12-16T21:00:00Z')).ouvert, false); // 16 h à Toronto
  assert.equal(horaire(geo('SK'), new Date('2026-12-16T21:00:00Z')).ouvert, true); // 15 h à Regina
});

test('la même minute donne des réponses différentes selon la région', () => {
  const t = new Date('2026-12-16T21:30:00Z'); // 17 h 30 Halifax, 16 h 30 Toronto, 15 h 30 Regina
  assert.equal(horaire(geo('NS'), t).ouvert, false);
  assert.equal(horaire(geo('QC'), t).ouvert, false);
  assert.equal(horaire(geo('SK'), t).ouvert, true);
  assert.equal(horaire(geo('SK'), t).heureLocale, '15:30');
  assert.match(horaire(geo('SK'), t).heures.fr, /Saskatchewan/);
});

test('fermé la fin de semaine, prochaine ouverture lundi', () => {
  const samedi = new Date('2026-12-19T16:00:00Z'); // samedi 11 h à Toronto
  const h = horaire(geo('ON'), samedi);
  assert.equal(h.ouvert, false);
  assert.equal(h.prochaine.fr, 'lundi à 8 h');
  assert.equal(h.prochaine.en, 'Monday at 8 a.m.');
  assert.equal(horaire(geo('ON'), new Date('2026-12-16T11:00:00Z')).prochaine.fr, 'aujourd\'hui à 8 h'); // 6 h
  assert.equal(horaire(geo('ON'), new Date('2026-12-16T22:00:00Z')).prochaine.fr, 'demain à 8 h'); // 17 h
});

test('hors Canada ou région inconnue : heure de l\'Est', () => {
  const h = horaire({ 'cloudfront-viewer-country': 'US', 'cloudfront-viewer-country-region': 'NY' }, mercredi1530Est);
  assert.equal(h.province, null);
  assert.equal(h.fuseau, 'America/Toronto');
  assert.equal(horaire({}, mercredi1530Est).ouvert, true);
});

test('paramètres de démonstration : region et forcer', () => {
  const t = new Date('2026-12-16T21:30:00Z');
  assert.equal(horaire(geo('QC'), t, { region: 'CA-SK' }).ouvert, true);
  assert.equal(horaire(geo('QC'), t, { region: 'CA-XX' }).province, 'CA-QC');
  assert.equal(horaire(geo('QC'), t, { forcer: 'ouvert' }).ouvert, true);
  assert.equal(horaire(geo('SK'), t, { forcer: 'ferme' }).ouvert, false);
});
