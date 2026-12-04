import { getEntry, type CollectionEntry } from 'astro:content';

export type Variante = 'a' | 'b';
export interface InfoExperience { cle: string; variante: Variante }

/** URL publique d'une page, comme la voit la fonction CloudFront (barre oblique finale). */
export const urlPublique = (p: CollectionEntry<'pages'>) => `/${p.data.langue}/${p.data.chemin}/`;

/**
 * Test A/B déclaré sur cette page (actif ou non), ou null. La variante B est générée même
 * quand le test est inactif : la fonction CloudFront peut encore y envoyer des visiteurs
 * jusqu'à l'application de l'infrastructure, et la page ne doit jamais être introuvable. Le build échoue si la page déclare une
 * variante B pour un test inconnu ou qui ne liste pas son URL (la fonction CloudFront
 * ne l'enverrait jamais vers la variante).
 */
export async function experienceDe(p: CollectionEntry<'pages'>) {
  const vb = p.data.varianteB;
  if (!vb) return null;
  const exp = await getEntry('experiences', vb.experience);
  if (!exp) throw new Error(`Test A/B inconnu « ${vb.experience} » dans ${p.id} (src/data/experiences/)`);
  if (!exp.data.pages.includes(urlPublique(p))) {
    throw new Error(`Le test « ${vb.experience} » ne liste pas ${urlPublique(p)} (src/data/experiences/${vb.experience}.json)`);
  }
  return { cle: vb.experience, actif: exp.data.actif, exp };
}

/** Modules de la variante B : chaque module B remplace le premier module A du même type. */
export function modulesVarianteB(p: CollectionEntry<'pages'>) {
  const modules = [...p.data.modules];
  for (const mb of p.data.varianteB?.modules ?? []) {
    const i = modules.findIndex((m) => m.type === mb.type);
    if (i === -1) throw new Error(`Variante B de ${p.id} : aucun module « ${mb.type} » à remplacer`);
    modules[i] = mb;
  }
  return modules;
}
