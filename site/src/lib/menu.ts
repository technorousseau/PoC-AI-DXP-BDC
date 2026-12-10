/**
 * Menu du haut du site, sur 2 lignes comme bdc.ca (ADR 0022 et 0028), lu dans
 * src/data/menu.json et validé au build : une erreur de structure ou une différence entre
 * le FR et l'EN fait échouer le build.
 * - `haut` : petits liens de la ligne du haut (à droite, au-dessus du menu principal);
 * - `principal` : entrées du menu principal; chacune est un lien simple ou un méga-menu
 *   à colonnes (titre de colonne facultatif).
 */
import { z } from 'astro/zod';
import donnees from '../data/menu.json';
import type { Langue } from '../i18n/ui';

const lien = z
  .object({
    libelle: z.string().min(1).max(60),
    url: z.string().regex(/^(https:\/\/|\/(fr|en)\/)/, 'URL externe en https ou adresse interne /fr/… ou /en/…'),
  })
  .strict();
const colonne = z.object({ titre: z.string().min(1).max(40).optional(), liens: z.array(lien).min(1).max(12) }).strict();
const entree = z.union([lien, z.object({ libelle: z.string().min(1).max(30), colonnes: z.array(colonne).min(1).max(4) }).strict()]);
const langue = z.object({ haut: z.array(lien).max(6), principal: z.array(entree).min(1).max(6) }).strict();
const schema = z.object({ $commentaire: z.string().optional(), fr: langue, en: langue }).strict();

export type LienMenu = z.infer<typeof lien>;
export type EntreeMenu = z.infer<typeof entree>;
export type MenuLangue = z.infer<typeof langue>;

const menu = schema.parse(donnees);

// Les deux langues officielles ont le même menu : mêmes entrées, mêmes colonnes, même nombre de liens.
const forme = (m: MenuLangue) =>
  `${m.haut.length}|` + m.principal.map((e) => ('colonnes' in e ? e.colonnes.map((c) => `${c.titre ? 't' : ''}${c.liens.length}`).join('+') : '0')).join(',');
if (forme(menu.fr) !== forme(menu.en)) {
  throw new Error(`Menu : la structure FR (${forme(menu.fr)}) diffère de la structure EN (${forme(menu.en)}).`);
}

/** Tous les liens d'un menu (ligne du haut, entrées simples et liens des méga-menus). */
export const tousLesLiens = (m: MenuLangue): LienMenu[] => [
  ...m.haut,
  ...m.principal.flatMap((e) => ('colonnes' in e ? e.colonnes.flatMap((c) => c.liens) : [e])),
];

for (const l of ['fr', 'en'] as const) {
  for (const x of tousLesLiens(menu[l])) {
    if (x.url.startsWith('/') && !x.url.startsWith(`/${l}/`)) throw new Error(`Menu ${l} : « ${x.libelle} » pointe vers l'autre langue (${x.url}).`);
  }
}

export const menuDe = (langue: Langue): MenuLangue => menu[langue];
