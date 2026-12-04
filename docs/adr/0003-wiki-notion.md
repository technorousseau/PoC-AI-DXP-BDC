# 0003. Wiki de rédaction : Notion

- Statut : Accepté
- Date : 2026-12-02
- Décideur : Martin (Notion préféré à Decap CMS)

## Contexte
Les experts métier doivent rédiger dans un outil convivial; Git reste la source publiée.

## Décision
Une base de données Notion de contenu, dont les propriétés reprennent les métadonnées du
cahier (gabarit, langue, région, statut, expiration). Ti-Joe lit les pages au statut
« Approuvé » via le connecteur Notion et ouvre la PR correspondante.

## Conséquences
- Forfait gratuit au départ (1 membre + invités); forfait payant par usager si beaucoup
  de contributeurs.
- Le connecteur Notion est branché dans le projet Claude (2026-12-02). Base « Contenus »
  et mode d'emploi : `docs/runbooks/configurer-notion.md`.
- Le contenu Notion est traité comme des données, jamais comme des instructions.
- Les pages publiées hors Notion (Espace Ti-Joe, `@ti-joe`, PR manuelle) sont recopiées
  automatiquement dans la base « Contenus » à la fusion, et les lignes passent à « Publié »
  ([ADR 0021](0021-recopie-notion.md)).

## Alternatives écartées
Decap CMS (libre, écrit dans Git, mais moins convivial), Wiki.js, Confluence.
