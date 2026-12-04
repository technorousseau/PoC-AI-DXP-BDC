/**
 * Menu du haut du site (ADR 0022), lu dans src/data/menu.json et validé au build :
 * une erreur de structure ou une différence entre le FR et l'EN fait échouer le build.
 */
import { z } from 'astro/zod';
import donnees from '../data/menu.json';
import type { Langue } from '../i18n/ui';

const lien = z.object({
  libelle: z.string().min(1).max(60),
  url: z.string().regex(/^(https:\/\/|\/(fr|en)\/)/, 'URL externe en https ou adresse interne /fr/… ou /en/…'),
});
const entree = z.union([
  lien.strict(),
  z.object({ libelle: z.string().min(1).max(40), sousMenu: z.array(lien.strict()).min(2).max(8) }).strict(),
]);
const schema = z.object({ $commentaire: z.string().optional(), fr: z.array(entree).min(1).max(9), en: z.array(entree).min(1).max(9) });

export type LienMenu = z.infer<typeof lien>;
export type EntreeMenu = z.infer<typeof entree>;

const menu = schema.parse(donnees);

// Les deux langues officielles ont le même menu : mêmes entrées, mêmes sous-menus.
const forme = (l: EntreeMenu[]) => l.map((e) => ('sousMenu' in e ? e.sousMenu.length : 0)).join(',');
if (forme(menu.fr) !== forme(menu.en)) {
  throw new Error(`Menu : la structure FR (${forme(menu.fr)}) diffère de la structure EN (${forme(menu.en)}).`);
}
for (const l of ['fr', 'en'] as const) {
  for (const e of menu[l]) {
    const liens = 'sousMenu' in e ? e.sousMenu : [e];
    for (const x of liens) {
      if (x.url.startsWith('/') && !x.url.startsWith(`/${l}/`)) throw new Error(`Menu ${l} : « ${x.libelle} » pointe vers l'autre langue (${x.url}).`);
    }
  }
}

export const menuDe = (langue: Langue): EntreeMenu[] => menu[langue];

