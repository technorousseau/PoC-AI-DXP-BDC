// Tests de la conversion du menu Notion en menu.json (ADR 0022 et 0028 : menu sur 2 lignes).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { construireMenu } from '../scripts/menu-depuis-notion.mjs';

const lire = (chemin) => JSON.parse(readFileSync(new URL(chemin, import.meta.url), 'utf8'));
const ligne = (libelleFr, libelleEn, lienFr, lienEn, ordre, extra = {}) => ({ libelleFr, libelleEn, lienFr, lienEn, ordre, statut: 'Publié', ...extra });

test('les lignes de la base Notion « Menu du site » redonnent exactement menu.json', () => {
  const { menu, erreurs } = construireMenu(lire('./donnees/menu-notion.json'));
  assert.deepEqual(erreurs, []);
  const fichier = lire('../src/data/menu.json');
  assert.deepEqual({ fr: menu.fr, en: menu.en }, { fr: fichier.fr, en: fichier.en });
});

test('2 lignes : la zone « Ligne du haut » va dans haut, le reste dans principal', () => {
  const { menu, erreurs } = construireMenu([
    { 'Libellé FR': 'Carrières', 'Libellé EN': 'Careers', 'Lien FR': '/fr/c/', 'Lien EN': '/en/c/', Zone: 'Ligne du haut', Ordre: 1, Statut: 'Approuvé' },
    { 'Libellé FR': 'Ressources', 'Libellé EN': 'Resources', 'Lien FR': '/fr/r/', 'Lien EN': '/en/r/', Ordre: 1, Statut: 'Approuvé' },
  ]);
  assert.deepEqual(erreurs, []);
  assert.deepEqual(menu.fr.haut, [{ libelle: 'Carrières', url: '/fr/c/' }]);
  assert.deepEqual(menu.en.principal, [{ libelle: 'Resources', url: '/en/r/' }]);
});

test('méga-menu : colonnes dans l\'ordre de leur premier lien, titres FR et EN, colonne sans titre permise', () => {
  const { menu, erreurs } = construireMenu([
    ligne('Financement', 'Financing', '', '', 10),
    ligne('B', 'B', '/fr/b/', '/en/b/', 30, { sousMenuDe: 'Financement', colonneFr: 'Investissement', colonneEn: 'Investments' }),
    ligne('A', 'A', '/fr/a/', '/en/a/', 10, { sousMenuDe: 'Financement', colonneFr: 'Prêts', colonneEn: 'Loans' }),
    ligne('A2', 'A2', '/fr/a2/', '/en/a2/', 20, { sousMenuDe: 'Financement', colonneFr: 'Prêts', colonneEn: 'Loans' }),
    ligne('Z', 'Z', '/fr/z/', '/en/z/', 40, { sousMenuDe: 'Financement' }),
    ligne('Brouillon', 'Draft', '/fr/x/', '/en/x/', 5, { sousMenuDe: 'Financement', statut: 'Brouillon' }),
  ]);
  assert.deepEqual(erreurs, []);
  assert.deepEqual(menu.en.principal[0], {
    libelle: 'Financing',
    colonnes: [
      { titre: 'Loans', liens: [{ libelle: 'A', url: '/en/a/' }, { libelle: 'A2', url: '/en/a2/' }] },
      { titre: 'Investments', liens: [{ libelle: 'B', url: '/en/b/' }] },
      { liens: [{ libelle: 'Z', url: '/en/z/' }] },
    ],
  });
});

test('erreurs claires : parent absent, mauvaise langue, libellé ou titre de colonne manquant, trop de colonnes', () => {
  const colonne = (n) => ligne(`L${n}`, `L${n}`, `/fr/${n}/`, `/en/${n}/`, n, { sousMenuDe: 'Annonces', colonneFr: `C${n}`, colonneEn: `C${n}` });
  const { erreurs } = construireMenu([
    ligne('Annonces', 'News', '', '', 10),
    colonne(1), colonne(2), colonne(3), colonne(4), colonne(5),
    ligne('Fusion', 'Merger', '/fr/f/', '/fr/f/', 10, { sousMenuDe: 'Annonces', colonneFr: 'C1', colonneEn: 'C1' }),
    ligne('Orphelin', 'Orphan', '/fr/o/', '/en/o/', 10, { sousMenuDe: 'Inexistant' }),
    ligne('Sans anglais', '', '/fr/s/', '/en/s/', 20),
    ligne('Moitié', 'Half', '/fr/m/', '/en/m/', 30, { sousMenuDe: 'Annonces', colonneFr: 'Seulement FR' }),
  ]);
  const texte = erreurs.join('\n');
  assert.match(texte, /de 1 à 4 colonnes/);
  assert.match(texte, /doit commencer par https:\/\/ ou \/en\//);
  assert.match(texte, /parente « Inexistant »/);
  assert.match(texte, /libellé FR ou EN manquant/);
  assert.match(texte, /titre de colonne FR et EN/);
});
