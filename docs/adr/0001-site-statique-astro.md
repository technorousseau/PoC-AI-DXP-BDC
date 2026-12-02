# 0001. Site statique Astro, contenu Markdown dans GitHub

- Statut : Accepté
- Date : 2026-12-02
- Décideur : Martin

## Contexte
Le cahier vise 100 % de pages vertes aux Core Web Vitals et un contenu versionné que
l'agent peut modifier par PR. Optimizely CMS est remplacé.

## Décision
Astro génère des pages HTML statiques. Le contenu est en Markdown avec un en-tête typé
(gabarit, langue, `cleTraduction`, région, statut, dates, modules) validé par un schéma
au build (`site/src/content.config.ts`). Une page invalide fait échouer la PR.

## Conséquences
- Aucun JavaScript par défaut : Lighthouse 100 en performance mesuré le 2 déc. 2026.
- Les rédacteurs n'écrivent pas directement dans Git : ils passent par Notion ou par Ti-Joe.
- Publication différée (date future) : nécessite un build à l'heure prévue.

## Alternatives écartées
Eleventy (moins de typage du contenu), Next.js en export statique (plus de JavaScript).
