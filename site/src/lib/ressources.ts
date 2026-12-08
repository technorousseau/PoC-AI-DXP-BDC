/** Section Ressources (ADR 0023) : classement, temps de lecture et listes. */
import type { CollectionEntry } from 'astro:content';
import classement from '../data/ressources.json';
import { pagesVisibles } from './pages';
import type { Langue } from '../i18n/ui';

export type Page = CollectionEntry<'pages'>;
export type Ressource = Page & { data: Page['data'] & { ressource: NonNullable<Page['data']['ressource']> } };

export const sujets = classement.sujets;
export const types = classement.types;
export const libelleSujet = (id: string, l: Langue) => sujets.find((s) => s.id === id)?.[l] ?? id;
export const libelleType = (id: string, l: Langue) => types.find((t) => t.id === id)?.[l] ?? id;

/** Adresse de l'accueil Ressources dans chaque langue. */
export const accueilRessources = { fr: '/fr/ressources/', en: '/en/resources/' } as const;

/** Temps de lecture : celui de la fiche, sinon 180 mots par minute, arrondi à la minute supérieure. */
export function dureeLecture(p: Ressource) {
  if (p.data.ressource.duree) return p.data.ressource.duree;
  const mots = (p.body ?? '').replace(/[#>*_`\-[\]()]/g, ' ').split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(mots / 180));
}

export const estRessource = (p: Page): p is Ressource => p.data.gabarit === 'ressource' && Boolean(p.data.ressource);

/** Ressources visibles d'une langue, de la plus récente à la plus ancienne (puis par titre). */
export async function ressources(langue: Langue): Promise<Ressource[]> {
  return (await pagesVisibles())
    .filter(estRessource)
    .filter((p) => p.data.langue === langue)
    .sort((a, b) => b.data.ressource.miseAJour.getTime() - a.data.ressource.miseAJour.getTime() || a.data.titre.localeCompare(b.data.titre, langue));
}

/** Ressources connexes : même sujet d'abord, puis le même type, sans la ressource elle-même. */
export async function connexes(p: Ressource, nombre = 3): Promise<Ressource[]> {
  const autres = (await ressources(p.data.langue)).filter((r) => r.data.cleTraduction !== p.data.cleTraduction);
  const score = (r: Ressource) => (r.data.ressource.sujet === p.data.ressource.sujet ? 2 : 0) + (r.data.ressource.type === p.data.ressource.type ? 1 : 0);
  return autres.map((r, i) => ({ r, i })).sort((a, b) => score(b.r) - score(a.r) || a.i - b.i).slice(0, nombre).map((x) => x.r);
}

export const urlDe = (p: Page) => `/${p.data.langue}/${p.data.chemin}/`;

export const dateLongue = (d: Date, l: Langue) =>
  d.toLocaleDateString(l === 'fr' ? 'fr-CA' : 'en-CA', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });

/** Format affiché sur la carte et sous le titre : PDF et pages, outil interactif ou temps de lecture. */
export function format(p: Ressource, ui: { pages: (n: number) => string; lecture: (m: number) => string; interactif: string }) {
  const f = p.data.ressource;
  if (f.fichier) return ui.pages(f.fichier.pages);
  if (f.type === 'outil') return ui.interactif;
  return ui.lecture(dureeLecture(p));
}
