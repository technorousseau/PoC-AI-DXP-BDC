/**
 * llms.txt (ADR 0027) : sommaire du site pour les moteurs de réponse IA (ChatGPT, Perplexity,
 * Claude), au format proposé sur llmstxt.org. Généré à chaque build à partir des pages publiées :
 * titre, adresse et résumé de chaque page, par langue et par section. Coût presque nul, effet
 * encore non prouvé : c'est un complément aux données structurées, pas un remplacement.
 */
import type { APIRoute } from 'astro';
import { pagesVisibles } from '../lib/pages';
import { SITE, urlPage } from '../lib/seo';

const SECTIONS: Record<string, { fr: string; en: string }> = {
  'a-propos': { fr: 'À propos', en: 'About' }, about: { fr: 'À propos', en: 'About' },
  annonces: { fr: 'Annonces', en: 'Announcements' }, announcements: { fr: 'Annonces', en: 'Announcements' },
  campagnes: { fr: 'Campagnes régionales', en: 'Regional campaigns' }, campaigns: { fr: 'Campagnes régionales', en: 'Regional campaigns' },
  financement: { fr: 'Financement', en: 'Financing' }, financing: { fr: 'Financement', en: 'Financing' },
  ressources: { fr: 'Ressources', en: 'Resources' }, resources: { fr: 'Ressources', en: 'Resources' },
};

export const GET: APIRoute = async () => {
  const pages = await pagesVisibles();
  const lignes = [
    '# BDC',
    '',
    "> BDC, la banque des entrepreneur.es : financement, services-conseils et ressources pour les entreprises canadiennes. Site bilingue (français et anglais). Chaque page cite la source et la date de ses chiffres.",
    '',
  ];
  for (const langue of ['fr', 'en'] as const) {
    lignes.push(langue === 'fr' ? '## Français' : '## English', '');
    const groupes = new Map<string, typeof pages>();
    for (const p of pages.filter((x) => x.data.langue === langue)) {
      const seg = p.data.chemin.split('/')[0];
      const nom = SECTIONS[seg]?.[langue] ?? seg;
      groupes.set(nom, [...(groupes.get(nom) ?? []), p]);
    }
    for (const [nom, liste] of [...groupes].sort(([a], [b]) => a.localeCompare(b, langue))) {
      lignes.push(`### ${nom}`, '');
      for (const p of liste.sort((a, b) => a.data.chemin.localeCompare(b.data.chemin))) {
        lignes.push(`- [${p.data.titre}](${SITE}${urlPage(p)}): ${p.data.ressource?.resume ?? p.data.description}`);
      }
      lignes.push('');
    }
  }
  return new Response(lignes.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
