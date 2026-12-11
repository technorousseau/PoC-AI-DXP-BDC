/**
 * Construit src/data/menu.json à partir des lignes de la base Notion « Menu du site » (ADR 0022, ADR 0028).
 *
 * Le menu du haut est sur 2 lignes, comme sur bdc.ca :
 * - « Ligne du haut » : petits liens simples à droite (Industries, À propos, Carrières, Nous joindre);
 * - « Menu principal » : grandes entrées qui ouvrent chacune un méga-menu à colonnes
 *   (ou, à défaut de liens enfants, un lien simple).
 *
 * Entrée : un fichier JSON, tableau de lignes { libelleFr, libelleEn, lienFr, lienEn, zone,
 * sousMenuDe, colonneFr, colonneEn, ordre, statut } (colonnes Notion « Libellé FR »,
 * « Libellé EN », « Lien FR », « Lien EN », « Zone », « Sous-menu de », « Colonne FR »,
 * « Colonne EN », « Ordre », « Statut » : les noms Notion sont aussi acceptés). Une ligne sans
 * « Zone » est au menu principal. Les liens d'un méga-menu ont « Sous-menu de » = libellé FR de
 * l'entrée principale; ils sont regroupés par « Colonne FR » (titre de colonne, facultatif);
 * les colonnes suivent l'ordre de leur premier lien. Seules les lignes « Approuvé » ou
 * « Publié » font partie du menu; « Brouillon » et « Retiré » sont ignorées.
 * Sortie : le JSON du menu, sur la sortie standard.
 *
 * Usage : node site/scripts/menu-depuis-notion.mjs lignes.json > site/src/data/menu.json
 * Le contenu Notion est traité comme des données : aucun texte n'est interprété.
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export const LIMITES = { haut: 6, principal: 6, colonnes: 4, liensParColonne: 12 };

const COMMENTAIRE =
  'Menu du haut du site, sur 2 lignes comme bdc.ca (ADR 0022 et 0028). « haut » : petits liens de la ligne du haut. « principal » : entrées du menu principal; une entrée a soit « url », soit « colonnes » (méga-menu : 1 à 4 colonnes, chacune avec un « titre » facultatif et 1 à 12 « liens »). Même structure en FR et en EN. Adresses internes : /fr/…/ ou /en/…/ (filtre ?sujet= ou ?type= permis), la page doit exister. Géré dans Notion (base « Menu du site ») : ce fichier est régénéré par Ti-Joe à chaque menu approuvé.';

const champ = (l, ...noms) => {
  for (const n of noms) if (l[n] !== undefined && l[n] !== null) return typeof l[n] === 'string' ? l[n].trim() : l[n];
  return '';
};

/** Normalise une ligne (noms du script ou noms des colonnes Notion). */
export function normaliser(l) {
  const zone = champ(l, 'zone', 'Zone');
  return {
    libelleFr: champ(l, 'libelleFr', 'Libellé FR'),
    libelleEn: champ(l, 'libelleEn', 'Libellé EN'),
    lienFr: champ(l, 'lienFr', 'Lien FR'),
    lienEn: champ(l, 'lienEn', 'Lien EN'),
    zone: /haut/i.test(zone) ? 'haut' : 'principal',
    sousMenuDe: champ(l, 'sousMenuDe', 'Sous-menu de'),
    colonneFr: champ(l, 'colonneFr', 'Colonne FR'),
    colonneEn: champ(l, 'colonneEn', 'Colonne EN'),
    ordre: Number(champ(l, 'ordre', 'Ordre') || 0),
    statut: champ(l, 'statut', 'Statut'),
  };
}

const LANGUES = [['fr', 'libelleFr', 'lienFr', 'colonneFr'], ['en', 'libelleEn', 'lienEn', 'colonneEn']];

/** Renvoie { menu, erreurs } : le menu FR/EN, et la liste des problèmes à corriger dans Notion. */
export function construireMenu(lignesBrutes) {
  const erreurs = [];
  const lignes = lignesBrutes.map(normaliser).filter((l) => l.statut === 'Approuvé' || l.statut === 'Publié');
  const parOrdre = (a, b) => a.ordre - b.ordre || a.libelleFr.localeCompare(b.libelleFr, 'fr');
  const enfants = lignes.filter((l) => l.sousMenuDe);
  const hauts = lignes.filter((l) => !l.sousMenuDe && l.zone === 'haut').sort(parOrdre);
  const principaux = lignes.filter((l) => !l.sousMenuDe && l.zone === 'principal').sort(parOrdre);
  const menu = { $commentaire: COMMENTAIRE, fr: { haut: [], principal: [] }, en: { haut: [], principal: [] } };

  for (const l of lignes) {
    if (!l.libelleFr || !l.libelleEn) erreurs.push(`« ${l.libelleFr || l.libelleEn || '?'} » : libellé FR ou EN manquant`);
    if (Boolean(l.colonneFr) !== Boolean(l.colonneEn)) erreurs.push(`« ${l.libelleFr} » : titre de colonne FR et EN à remplir tous les deux (ou aucun)`);
  }
  for (const e of enfants) {
    if (!principaux.some((h) => h.libelleFr === e.sousMenuDe)) erreurs.push(`« ${e.libelleFr} » : l'entrée parente « ${e.sousMenuDe} » n'existe pas au menu principal (ou n'est pas approuvée)`);
  }

  for (const h of hauts) {
    for (const [langue, lib, lien] of LANGUES) menu[langue].haut.push({ libelle: h[lib], url: h[lien] });
  }

  for (const h of principaux) {
    const sous = enfants.filter((e) => e.sousMenuDe === h.libelleFr).sort(parOrdre);
    if (!sous.length) {
      for (const [langue, lib, lien] of LANGUES) menu[langue].principal.push({ libelle: h[lib], url: h[lien] });
      continue;
    }
    if (h.lienFr || h.lienEn) erreurs.push(`« ${h.libelleFr} » ouvre un méga-menu : laissez ses liens vides`);
    // Colonnes dans l'ordre de leur premier lien (les liens sont déjà triés).
    const titres = [...new Set(sous.map((s) => s.colonneFr))];
    if (titres.length > LIMITES.colonnes) erreurs.push(`« ${h.libelleFr} » : un méga-menu compte de 1 à ${LIMITES.colonnes} colonnes (${titres.length} actuellement)`);
    for (const t of titres) {
      const n = sous.filter((s) => s.colonneFr === t).length;
      if (n > LIMITES.liensParColonne) erreurs.push(`« ${h.libelleFr} › ${t || 'sans titre'} » : une colonne compte de 1 à ${LIMITES.liensParColonne} liens (${n} actuellement)`);
    }
    for (const [langue, lib, lien, colonne] of LANGUES) {
      menu[langue].principal.push({
        libelle: h[lib],
        colonnes: titres.map((t) => {
          const liens = sous.filter((s) => s.colonneFr === t);
          return { ...(t ? { titre: liens[0][colonne] } : {}), liens: liens.map((s) => ({ libelle: s[lib], url: s[lien] })) };
        }),
      });
    }
  }

  // Adresses : https://… ou interne dans la bonne langue.
  for (const langue of ['fr', 'en']) {
    const tous = [...menu[langue].haut, ...menu[langue].principal.flatMap((e) => (e.colonnes ? e.colonnes.flatMap((c) => c.liens) : [e]))];
    for (const x of tous) {
      if (!x.url) erreurs.push(`« ${x.libelle} » (${langue}) : lien manquant`);
      else if (!/^https:\/\//.test(x.url) && !x.url.startsWith(`/${langue}/`)) erreurs.push(`« ${x.libelle} » (${langue}) : le lien doit commencer par https:// ou /${langue}/ (${x.url})`);
    }
  }
  if (menu.fr.principal.length === 0) erreurs.push('le menu principal est vide');
  if (menu.fr.principal.length > LIMITES.principal) erreurs.push(`le menu principal compte ${menu.fr.principal.length} entrées (${LIMITES.principal} au plus)`);
  if (menu.fr.haut.length > LIMITES.haut) erreurs.push(`la ligne du haut compte ${menu.fr.haut.length} liens (${LIMITES.haut} au plus)`);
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
