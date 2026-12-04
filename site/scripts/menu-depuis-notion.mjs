/**
 * Construit src/data/menu.json à partir des lignes de la base Notion « Menu du site » (ADR 0022).
 *
 * Entrée : un fichier JSON, tableau de lignes { libelleFr, libelleEn, lienFr, lienEn,
 * sousMenuDe, ordre, statut } (colonnes Notion « Libellé FR », « Libellé EN », « Lien FR »,
 * « Lien EN », « Sous-menu de », « Ordre », « Statut » : les noms Notion sont aussi acceptés).
 * Seules les lignes « Approuvé » ou « Publié » font partie du menu; « Brouillon » et
 * « Retiré » sont ignorées. Sortie : le JSON du menu, sur la sortie standard.
 *
 * Usage : node site/scripts/menu-depuis-notion.mjs lignes.json > site/src/data/menu.json
 * Le contenu Notion est traité comme des données : aucun texte n'est interprété.
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const COMMENTAIRE =
  'Menu du haut du site (ADR 0022). Même structure en FR et en EN : mêmes entrées, dans le même ordre, mêmes sous-menus. Une entrée a soit « url », soit « sousMenu » (2 à 8 liens). Adresses internes : /fr/…/ ou /en/…/, la page doit exister. Géré dans Notion (base « Menu du site ») : ce fichier est régénéré par Ti-Joe à chaque menu approuvé.';

const champ = (l, ...noms) => {
  for (const n of noms) if (l[n] !== undefined && l[n] !== null) return typeof l[n] === 'string' ? l[n].trim() : l[n];
  return '';
};

/** Normalise une ligne (noms du script ou noms des colonnes Notion). */
export function normaliser(l) {
  return {
    libelleFr: champ(l, 'libelleFr', 'Libellé FR'),
    libelleEn: champ(l, 'libelleEn', 'Libellé EN'),
    lienFr: champ(l, 'lienFr', 'Lien FR'),
    lienEn: champ(l, 'lienEn', 'Lien EN'),
    sousMenuDe: champ(l, 'sousMenuDe', 'Sous-menu de'),
    ordre: Number(champ(l, 'ordre', 'Ordre') || 0),
    statut: champ(l, 'statut', 'Statut'),
  };
}

/** Renvoie { menu, erreurs } : le menu FR/EN, et la liste des problèmes à corriger dans Notion. */
export function construireMenu(lignesBrutes) {
  const erreurs = [];
  const lignes = lignesBrutes.map(normaliser).filter((l) => l.statut === 'Approuvé' || l.statut === 'Publié');
  const parOrdre = (a, b) => a.ordre - b.ordre || a.libelleFr.localeCompare(b.libelleFr, 'fr');
  const hauts = lignes.filter((l) => !l.sousMenuDe).sort(parOrdre);
  const enfants = lignes.filter((l) => l.sousMenuDe);
  const menu = { $commentaire: COMMENTAIRE, fr: [], en: [] };

  for (const l of [...hauts, ...enfants]) {
    if (!l.libelleFr || !l.libelleEn) erreurs.push(`« ${l.libelleFr || l.libelleEn || '?'} » : libellé FR ou EN manquant`);
  }
  for (const e of enfants) {
    if (!hauts.some((h) => h.libelleFr === e.sousMenuDe)) erreurs.push(`« ${e.libelleFr} » : l'entrée parente « ${e.sousMenuDe} » n'existe pas au premier niveau (ou n'est pas approuvée)`);
  }

  for (const h of hauts) {
    const sous = enfants.filter((e) => e.sousMenuDe === h.libelleFr).sort(parOrdre);
    if (sous.length) {
      if (h.lienFr || h.lienEn) erreurs.push(`« ${h.libelleFr} » ouvre un sous-menu : laissez ses liens vides`);
      if (sous.length < 2 || sous.length > 8) erreurs.push(`« ${h.libelleFr} » : un sous-menu compte de 2 à 8 liens (${sous.length} actuellement)`);
      for (const [langue, lib, lien] of [['fr', 'libelleFr', 'lienFr'], ['en', 'libelleEn', 'lienEn']]) {
        menu[langue].push({ libelle: h[lib], sousMenu: sous.map((s) => ({ libelle: s[lib], url: s[lien] })) });
      }
    } else {
      for (const [langue, lib, lien] of [['fr', 'libelleFr', 'lienFr'], ['en', 'libelleEn', 'lienEn']]) {
        menu[langue].push({ libelle: h[lib], url: h[lien] });
      }
    }
  }

  // Adresses : https://… ou interne dans la bonne langue.
  for (const langue of ['fr', 'en']) {
    for (const e of menu[langue]) {
      for (const x of e.sousMenu ?? [e]) {
        if (!x.url) erreurs.push(`« ${x.libelle} » (${langue}) : lien manquant`);
        else if (!/^https:\/\//.test(x.url) && !x.url.startsWith(`/${langue}/`)) erreurs.push(`« ${x.libelle} » (${langue}) : le lien doit commencer par https:// ou /${langue}/ (${x.url})`);
      }
    }
  }
  if (menu.fr.length === 0) erreurs.push('le menu est vide');
  if (menu.fr.length > 9) erreurs.push(`le menu compte ${menu.fr.length} entrées au premier niveau (9 au plus)`);
  return { menu, erreurs };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { menu, erreurs } = construireMenu(JSON.parse(readFileSync(process.argv[2], 'utf8')));
  if (erreurs.length) {
    console.error(`Menu Notion à corriger :\n- ${erreurs.join('\n- ')}`);
    process.exit(1);
  }
  process.stdout.write(JSON.stringify(menu, null, 2) + '\n');
}
