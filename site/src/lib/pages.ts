import { getCollection, type CollectionEntry } from 'astro:content';

/** Une page est visible si elle est publiée et non expirée (retrait automatique). */
export function estVisible(p: CollectionEntry<'pages'>, maintenant = new Date()) {
  if (p.data.statut !== 'publie') return false;
  if (p.data.publication && p.data.publication > maintenant) return false;
  if (p.data.expiration && p.data.expiration <= maintenant) return false;
  return true;
}

export async function pagesVisibles() {
  return (await getCollection('pages')).filter((p) => estVisible(p));
}

/** URL de la version dans l'autre langue (même cleTraduction). */
export function urlAutreLangue(p: CollectionEntry<'pages'>, toutes: CollectionEntry<'pages'>[]) {
  const autre = p.data.langue === 'fr' ? 'en' : 'fr';
  const t = toutes.find((x) => x.data.cleTraduction === p.data.cleTraduction && x.data.langue === autre);
  return t ? `/${autre}/${t.data.chemin}/` : autre === 'en' ? '/en/about/' : '/fr/a-propos/';
}
