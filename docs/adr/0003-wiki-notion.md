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

- **Ti-Joe dans Notion** (2026-12-03, demande de Martin) : un commentaire qui commence par
  « Ti-Joe : » sur une page de Contenus (ou, pour un nouveau modèle, sur la page de
  rédaction) est traité à la vérification horaire. Ti-Joe répond dans la discussion
  (« 🤖 Ti-Joe : ») et peut écrire dans la page, mais ne change jamais le statut et n'ouvre
  aucune PR : la publication reste « Approuvé » › PR › approbation humaine. Délai d'une heure
  au plus en heures ouvrables; l'Espace Ti-Joe reste la voie immédiate. Notion AI (payant)
  écarté : il ne connaît ni nos règles ni le site.

## Alternatives écartées
Decap CMS (libre, écrit dans Git, mais moins convivial), Wiki.js, Confluence.
