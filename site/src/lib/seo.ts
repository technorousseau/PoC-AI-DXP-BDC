/**
 * Référencement (SEO) et visibilité dans les moteurs de réponse IA (GEO), ADR 0027.
 * Date de mise à jour, image de partage et données structurées JSON-LD (schema.org) d'une page.
 */
import { execFileSync } from 'node:child_process';
import { getImage } from 'astro:assets';
import type { CollectionEntry } from 'astro:content';
import { media } from './medias';

type Page = CollectionEntry<'pages'>;
type Centre = CollectionEntry<'centres'>;

export const SITE = 'https://www.pocbdc.info';
const absolue = (chemin: string) => new URL(chemin, SITE).href;
export const urlPage = (p: Page) => `/${p.data.langue}/${p.data.chemin}/`;

const datesGit = new Map<string, Date | undefined>();
/**
 * Date de mise à jour : celle de la fiche d'une ressource, sinon la date du dernier commit
 * qui a modifié le fichier de la page (les workflows clonent tout l'historique pour ça).
 */
export function dateMiseAJour(p: Page): Date | undefined {
  if (p.data.ressource) return p.data.ressource.miseAJour;
  const fichier = p.filePath;
  if (!fichier) return undefined;
  if (!datesGit.has(fichier)) {
    let date: Date | undefined;
    try {
      const sortie = execFileSync('git', ['log', '-1', '--format=%cI', '--', fichier], { encoding: 'utf8' }).trim();
      date = sortie ? new Date(sortie) : undefined;
    } catch { date = undefined; }
    datesGit.set(fichier, date);
  }
  return datesGit.get(fichier);
}

/** Image de partage (LinkedIn, Teams) : l'image du héros ou de la ressource, recadrée 1200 x 630. */
export async function imagePartage(p: Page): Promise<string | undefined> {
  const heros = p.data.modules.find((m) => m.type === 'heros');
  const id = p.data.ressource?.image ?? (heros?.type === 'heros' ? heros.image : undefined);
  if (!id) return undefined;
  const m = await media(id);
  if (!m) return undefined;
  const img = await getImage({ src: m.data.fichier, width: 1200, height: 630, format: 'jpeg', fit: 'cover' });
  return img.src;
}

const ORGANISATION = {
  '@type': 'Organization',
  '@id': `${SITE}/#organisation`,
  name: 'BDC',
  alternateName: ['Banque de développement du Canada', 'Business Development Bank of Canada'],
  url: SITE,
};

/** Données structurées de la page : WebPage ou Article, fil d'Ariane, FAQ et centre d'affaires. */
export function donneesStructurees(p: Page, fil: { libelle: string; url: string }[], centre?: Centre) {
  const d = p.data;
  const url = absolue(urlPage(p));
  const langue = d.langue === 'fr' ? 'fr-CA' : 'en-CA';
  const maj = dateMiseAJour(p);
  const graphe: Record<string, unknown>[] = [ORGANISATION];

  graphe.push({
    '@type': d.gabarit === 'ressource' || d.gabarit === 'article' ? 'Article' : 'WebPage',
    '@id': `${url}#page`,
    url,
    name: d.titre,
    headline: d.titre,
    description: d.ressource?.resume ?? d.description,
    inLanguage: langue,
    ...(maj && { dateModified: maj.toISOString() }),
    publisher: { '@id': ORGANISATION['@id'] },
    isPartOf: { '@type': 'WebSite', url: SITE, name: 'BDC' },
  });

  const elements = [...fil, { libelle: d.titre, url: urlPage(p) }];
  graphe.push({
    '@type': 'BreadcrumbList',
    itemListElement: elements.map((e, i) => ({ '@type': 'ListItem', position: i + 1, name: e.libelle, item: absolue(e.url) })),
  });

  const questions = d.modules.flatMap((m) => (m.type === 'faq' ? m.questions : []));
  if (questions.length) {
    graphe.push({
      '@type': 'FAQPage',
      mainEntity: questions.map((q) => ({ '@type': 'Question', name: q.question, acceptedAnswer: { '@type': 'Answer', text: q.reponse } })),
    });
  }

  if (centre) {
    graphe.push({
      '@type': 'BankOrCreditUnion',
      name: `BDC ${centre.data.nom[d.langue]}`,
      address: centre.data.adresse[d.langue],
      telephone: centre.data.telephone,
      areaServed: centre.data.nom[d.langue],
      parentOrganization: { '@id': ORGANISATION['@id'] },
    });
  }

  return { '@context': 'https://schema.org', '@graph': graphe };
}
