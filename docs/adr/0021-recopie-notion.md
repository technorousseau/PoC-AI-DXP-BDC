# 0021. Recopie automatique dans Notion des pages publiées hors Notion

- Statut : Accepté (complète l'ADR 0003)
- Date : 2026-12-03
- Décideur : Martin (« go pour la recopie automatique dans Notion des pages publiées depuis
  l'Espace Ti-Joe; aujourd'hui, je le fais à la main »)

## Contexte
La base Notion « Contenus » sert d'inventaire des pages du site. Les pages créées depuis
l'Espace Ti-Joe, par `@ti-joe` dans un ticket ou par une PR manuelle n'y apparaissaient
pas : il fallait les recopier à la main (ex. campagne Vaughan, PR 38). Après la fusion
d'une PR venue de Notion, il fallait aussi repasser la ligne à « Publié » à la main.

## Décision
- Un workflow GitHub Actions, **« Recopie Notion »**, se déclenche à la fusion dans `main`
  de toute PR qui touche `site/src/content/pages/`. Le script
  `site/scripts/recopie-notion.mjs` traite chaque page FR/EN modifiée :
  - **absente de Notion** (même Chemin et même Langue) : une ligne est créée au statut
    « Publié », avec ses propriétés (titre, langue, clé de traduction, chemin, gabarit,
    centre, lien de la PR, dates) et le texte de ses modules. Une citation en tête indique
    d'où vient la page;
  - **déjà dans Notion** : la ligne passe à « Publié » et « Lien de la PR » est rempli s'il
    est vide. Si la PR n'est pas celle de la ligne (texte modifié hors Notion), un
    commentaire Notion le signale. Le texte d'une page Notion n'est jamais réécrit : il
    appartient aux rédacteurs.
- **Sens unique** GitHub → Notion. Git reste la source publiée; une page recopiée ne
  repart vers le site que si quelqu'un la modifie et la passe à « Approuvé ».
- **Accès** : une intégration interne Notion (« Ti-Joe recopie »), limitée à la base
  « Contenus », avec lecture, modification, insertion de contenu et commentaires. Son jeton
  est dans le secret GitHub `NOTION_TOKEN`, saisi directement par Martin. Sans ce secret,
  le workflow ne fait rien.
- Quand une PR modifie le menu, les lignes « Approuvé » de la base « Menu du site » passent
  aussi à « Publié » (ADR 0022).
- Une PR déjà fusionnée peut être recopiée à la demande (Actions › Recopie Notion › Run
  workflow, numéro de la PR).

## Conséquences
- Plus de recopie manuelle; la base « Contenus » reflète tout ce qui est en ligne.
- L'étape « Ti-Joe passe la ligne à Publié » du parcours Notion devient automatique.
- Aucun coût : API Notion gratuite, aucun appel à Claude.
- Le texte recopié est une copie de lecture : formulaires et tests A/B y sont résumés en une
  ligne. Les images de la Médiathèque (héros, cartes, image avec légende) apparaissent avec
  leur nom, leur légende et un **aperçu** (mise à jour du 2026-12-03, demande de Martin).
  L'aperçu est lu dans le dépôt GitHub public (`raw.githubusercontent.com`), car le site est
  protégé par mot de passe; les images de la Médiathèque sont libres de droits pour le PoC.
- Tests automatisés avec une API Notion simulée (`site/tests/recopie-notion.test.mjs`,
  dans `npm run test:content`).

## Alternatives écartées
- Recopie par Claude (connecteur Notion) dans une tâche planifiée : coûte des appels à
  Claude pour une tâche mécanique, et dépend d'une session ouverte.
- Synchronisation dans les deux sens : risque d'écraser le travail des rédacteurs.
