/** Section Ressources (ADR 0023) : classement, temps de lecture et listes. */
import type { CollectionEntry } from 'astro:content';
import classement from '../data/ressources.json';
import catalogueSolutions from '../data/solutions.json';
import { pagesVisibles } from './pages';
import type { Langue } from '../i18n/ui';

export type Page = CollectionEntry<'pages'>;
export type Ressource = Page & { data: Page['data'] & { ressource: NonNullable<Page['data']['ressource']> } };

export const sujets = classement.sujets;
export const types = classement.types;
export const libelleSujet = (id: string, l: Langue) => sujets.find((s) => s.id === id)?.[l] ?? id;
export const libelleType = (id: string, l: Langue) => types.find((t) => t.id === id)?.[l] ?? id;
export const libelleSousSujet = (id: string, l: Langue) => classement.sousSujets.find((s) => s.id === id)?.[l] ?? id;
export const libelleEtape = (id: string, l: Langue) => classement.etapes.find((e) => e.id === id)?.[l] ?? id;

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

/* ---------- Parcours de lecture (ADR 0026) ---------- */

export type Solution = (typeof catalogueSolutions.solutions)[number];
const lectures = new Set(['article', 'guide', 'webinaire']);
const boite = new Set(['outil', 'modele']);
/** Étapes proposées dans la boîte de droite : A → A et B, B → B et C, C → aucune (solutions). */
const ETAPES_SUIVANTES: Record<string, string[]> = { a: ['a', 'b'], b: ['b', 'c'], c: [] };

/** Étapes que la boîte de droite propose pour cette ressource (règle, ou exception de la fiche). */
export const etapesProposees = (p: Ressource) => p.data.ressource.etapesSuggerees ?? ETAPES_SUIVANTES[p.data.ressource.etape];

/**
 * Zone 1, boîte de droite d'un article A ou B : candidats dans l'ordre de préférence.
 * Même sous-sujet (hub) d'abord, puis le même sujet; l'étape la plus avancée d'abord pour
 * faire progresser le lecteur (A → B → C), puis la plus récente. Le navigateur retire ensuite
 * ceux déjà lus (si le visiteur l'accepte) et en garde 3.
 */
export async function candidatsBoiteDroite(p: Ressource, max = 8): Promise<Ressource[]> {
  const f = p.data.ressource;
  const etapes = etapesProposees(p);
  if (etapes.length === 0) return [];
  const rang = (r: Ressource) => (r.data.ressource.sousSujet === f.sousSujet ? 0 : 1) * 10 + (etapes.length - 1 - etapes.indexOf(r.data.ressource.etape));
  return (await ressources(p.data.langue))
    .filter((r) => r.data.cleTraduction !== p.data.cleTraduction && r.data.ressource.sujet === f.sujet && lectures.has(r.data.ressource.type) && etapes.includes(r.data.ressource.etape))
    .map((r, i) => ({ r, i }))
    .sort((a, b) => rang(a.r) - rang(b.r) || a.i - b.i)
    .slice(0, max)
    .map((x) => x.r);
}

async function parCles(p: Ressource, cles: string[]) {
  const toutes = await ressources(p.data.langue);
  return cles.map((c) => {
    const r = toutes.find((x) => x.data.cleTraduction === c);
    if (!r) throw new Error(`Ressource « ${c} » introuvable (référencée par ${p.id})`);
    return r;
  });
}

/** Zone 2, « Explorer davantage » : choix de la fiche, sinon les plus récentes d'autres sujets (sans règle d'étape). */
export async function transversales(p: Ressource, exclure: Ressource[] = [], nombre = 3): Promise<Ressource[]> {
  const f = p.data.ressource;
  if (f.transversaux) return parCles(p, f.transversaux);
  const exclues = new Set([p, ...exclure].map((r) => r.data.cleTraduction));
  return (await ressources(p.data.langue)).filter((r) => !exclues.has(r.data.cleTraduction) && r.data.ressource.sujet !== f.sujet && lectures.has(r.data.ressource.type)).slice(0, nombre);
}

/** Zone 3, boîte à outils : outils et modèles choisis, sinon ceux du même sujet d'abord. */
export async function outilsPertinents(p: Ressource, nombre = 3): Promise<Ressource[]> {
  const f = p.data.ressource;
  if (f.outils) return parCles(p, f.outils);
  return (await ressources(p.data.langue))
    .filter((r) => r.data.cleTraduction !== p.data.cleTraduction && boite.has(r.data.ressource.type))
    .map((r, i) => ({ r, i }))
    .sort((a, b) => Number(b.r.data.ressource.sujet === f.sujet) - Number(a.r.data.ressource.sujet === f.sujet) || a.i - b.i)
    .slice(0, nombre)
    .map((x) => x.r);
}

/** Zone 4 et boîte de droite des articles C : solutions choisies, sinon celles du sujet (financement d'abord). */
export function solutionsPour(p: Ressource, nombre = 3): Solution[] {
  const f = p.data.ressource;
  const liste = f.solutions
    ? f.solutions.map((id) => catalogueSolutions.solutions.find((s) => s.id === id)!)
    : catalogueSolutions.solutions.filter((s) => s.sujets.includes(f.sujet)).sort((a, b) => Number(a.categorie === 'conseil') - Number(b.categorie === 'conseil'));
  return liste.slice(0, nombre);
}
