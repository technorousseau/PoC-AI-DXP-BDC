/**
 * Plan du site (ADR 0027) : toutes les pages de contenu publiées, avec leur version dans
 * l'autre langue et leur date de mise à jour. Les variantes régionales et B ne sont pas listées
 * (elles servent la même adresse publique). Robots.txt bloque encore tout : prototype interne.
 */
import type { APIRoute } from 'astro';
import { pagesVisibles, urlAutreLangue } from '../lib/pages';
import { dateMiseAJour, SITE, urlPage } from '../lib/seo';

const echapper = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');

export const GET: APIRoute = async () => {
  const pages = (await pagesVisibles()).sort((a, b) => urlPage(a).localeCompare(urlPage(b)));
  const entrees = pages.map((p) => {
    const ici = SITE + urlPage(p);
    const autre = SITE + urlAutreLangue(p, pages);
    const fr = p.data.langue === 'fr' ? ici : autre;
    const maj = dateMiseAJour(p);
    return [
      '  <url>',
      `    <loc>${echapper(ici)}</loc>`,
      maj ? `    <lastmod>${maj.toISOString().slice(0, 10)}</lastmod>` : '',
      `    <xhtml:link rel="alternate" hreflang="${p.data.langue}-CA" href="${echapper(ici)}"/>`,
      `    <xhtml:link rel="alternate" hreflang="${p.data.langue === 'fr' ? 'en' : 'fr'}-CA" href="${echapper(autre)}"/>`,
      `    <xhtml:link rel="alternate" hreflang="x-default" href="${echapper(fr)}"/>`,
      '  </url>',
    ].filter(Boolean).join('\n');
  });
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${entrees.join('\n')}\n</urlset>\n`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
