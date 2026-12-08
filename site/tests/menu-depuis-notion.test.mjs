// Tests de la conversion du menu Notion en menu.json (ADR 0022).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { construireMenu } from '../scripts/menu-depuis-notion.mjs';

const ligne = (libelleFr, libelleEn, lienFr, lienEn, ordre, sousMenuDe = '', statut = 'Publié') => ({ libelleFr, libelleEn, lienFr, lienEn, ordre, sousMenuDe, statut });

const ACTUEL = [
  ligne('Financement', 'Financing', '', '', 10),
  ligne('Prêt aux petites entreprises', 'Small business loan', '/fr/financement/pret-petite-entreprise/', '/en/financing/small-business-loan/', 10, 'Financement'),
  ligne('Tout le financement', 'All financing', 'https://www.bdc.ca/fr/financement', 'https://www.bdc.ca/en/financing', 20, 'Financement'),
  ligne('Consultation', 'Consulting', 'https://www.bdc.ca/fr/consultation', 'https://www.bdc.ca/en/consulting', 20),
  ligne('Industries', 'Industries', 'https://www.bdc.ca/fr/industries', 'https://www.bdc.ca/en/industries', 30),
  ligne('Ressources', 'Resources', '/fr/ressources/', '/en/resources/', 35),
  ligne('Campagnes', 'Campaigns', '', '', 40),
  ligne('Transition vers l’électrique à Vaughan', 'Electric transition in Vaughan', '/fr/campagnes/vaughan-transition-electrique/', '/en/campaigns/vaughan-electric-transition/', 20, 'Campagnes'),
  ligne('Aluminium dans la région de Québec', 'Aluminum in the Québec City region', '/fr/campagnes/quebec-fabricants-aluminium/', '/en/campaigns/quebec-aluminum-manufacturers/', 30, 'Campagnes'),
  ligne('Sciences de la vie à Burnaby', 'Life sciences in Burnaby', '/fr/campagnes/burnaby-sciences-vie/', '/en/campaigns/burnaby-life-sciences/', 10, 'Campagnes'),
  ligne('À propos', 'About', '/fr/a-propos/', '/en/about/', 50),
  ligne('Fusion BDC-EDC', 'BDC-EDC merger', '/fr/annonces/fusion-bdc-edc/', '/en/announcements/bdc-edc-merger/', 55),
  ligne('Carrières', 'Careers', 'https://www.bdc.ca/fr/carrieres', 'https://www.bdc.ca/en/careers', 60),
  ligne('Nous joindre', 'Contact us', 'https://www.bdc.ca/fr/nous-joindre', 'https://www.bdc.ca/en/contact-us', 70),
];

test('le menu Notion actuel redonne exactement menu.json', () => {
  const { menu, erreurs } = construireMenu(ACTUEL);
  assert.deepEqual(erreurs, []);
  const fichier = JSON.parse(readFileSync(new URL('../src/data/menu.json', import.meta.url), 'utf8'));
  assert.deepEqual({ fr: menu.fr, en: menu.en }, { fr: fichier.fr, en: fichier.en });
});

test('brouillon et retiré sont ignorés; ordre respecté', () => {
  const { menu } = construireMenu([
    ligne('B', 'B', '/fr/b/', '/en/b/', 20),
    ligne('A', 'A', '/fr/a/', '/en/a/', 10),
    ligne('Brouillon', 'Draft', '/fr/x/', '/en/x/', 5, '', 'Brouillon'),
    ligne('Retiré', 'Removed', '/fr/y/', '/en/y/', 1, '', 'Retiré'),
  ]);
  assert.deepEqual(menu.fr.map((e) => e.libelle), ['A', 'B']);
});

test('accepte les noms de colonnes Notion', () => {
  const { menu, erreurs } = construireMenu([{ 'Libellé FR': 'A', 'Libellé EN': 'A', 'Lien FR': '/fr/a/', 'Lien EN': '/en/a/', Ordre: 1, Statut: 'Approuvé' }]);
  assert.deepEqual(erreurs, []);
  assert.equal(menu.en[0].url, '/en/a/');
});

test('erreurs claires : parent absent, sous-menu trop court, mauvaise langue, libellé manquant', () => {
  const { erreurs } = construireMenu([
    ligne('Annonces', 'News', '', '', 10),
    ligne('Fusion', 'Merger', '/fr/annonces/fusion-bdc-edc/', '/fr/annonces/fusion-bdc-edc/', 10, 'Annonces'),
    ligne('Orphelin', 'Orphan', '/fr/o/', '/en/o/', 10, 'Inexistant'),
    ligne('Sans anglais', '', '/fr/s/', '/en/s/', 20),
  ]);
  const texte = erreurs.join('\n');
  assert.match(texte, /de 2 à 8 liens/);
  assert.match(texte, /doit commencer par https:\/\/ ou \/en\//);
  assert.match(texte, /parente « Inexistant »/);
  assert.match(texte, /libellé FR ou EN manquant/);
});
