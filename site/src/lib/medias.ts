/** Accès à la médiathèque (ADR 0020). */
import { getCollection, getEntry, type CollectionEntry } from 'astro:content';

export type Media = CollectionEntry<'medias'>;

/** Une image expirée n'est plus affichée (droits échus). */
export const estExpiree = (m: Media, aujourdhui = new Date()) => m.data.expiration < aujourdhui;

export async function media(id: string): Promise<Media | undefined> {
  const m = await getEntry('medias', id);
  if (!m) throw new Error(`Image « ${id} » introuvable dans src/assets/medias/ (fiche YAML manquante).`);
  if (estExpiree(m)) {
    console.warn(`[médiathèque] « ${id} » a expiré le ${m.data.expiration.toISOString().slice(0, 10)} : image masquée.`);
    return undefined;
  }
  return m;
}

export const toutesLesMedias = () => getCollection('medias');

/** Position CSS du point focal (object-position). */
export const positionFocale = (m: Media) => `${m.data.point_focal.x}% ${m.data.point_focal.y}%`;
