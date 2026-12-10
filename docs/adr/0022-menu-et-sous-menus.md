# 0022. Menu du haut et sous-menus

- Statut : Remplacé en partie par l'[ADR 0028](0028-menu-sur-2-lignes.md) (menu sur 2 lignes
  avec méga-menus, 2026-12-10). La gestion dans Notion et la validation au build restent.
- Date : 2026-12-03
- Décideur : Martin (« go » pour ajouter des pages au menu et générer des sous-menus)

## Contexte
Le menu du haut était une liste fixe de 6 liens, écrite dans le code (`i18n/ui.ts`). Le
méga-menu de bdc.ca était hors de la portée du PoC. Martin veut pouvoir ajouter des pages
au menu et créer des sous-menus, par une simple demande.

## Décision
- Le menu vit dans un fichier de données, **`site/src/data/menu.json`**, une liste par
  langue. Une entrée a soit une adresse (`url`), soit un sous-menu (`sousMenu`, 2 à 8 liens).
- **Validé au build** (`src/lib/menu.ts`) : schéma, même structure en FR et en EN (langues
  officielles), aucun lien interne vers l'autre langue. Le contrôle de contenu vérifie que
  chaque lien interne mène à une page qui existe.
- **Sous-menu accessible** : motif « divulgation » (disclosure) de l'APG ARIA : un bouton
  avec `aria-expanded` ouvre la liste; un seul sous-menu ouvert à la fois; Échap le ferme
  et rend le focus au bouton; un clic ailleurs ou le départ du focus le ferme. Sur mobile,
  la liste s'ouvre sous l'entrée plutôt qu'en surimpression. L'entrée est soulignée quand
  la page courante est dans son sous-menu. Aucune violation axe, sous-menu ouvert.
- **Modification** : dans la base Notion « Menu du site » (voir plus bas), ou par une demande
  à Ti-Joe (Espace Ti-Joe, `@ti-joe` ou note dans une page Notion), toujours par PR approuvée.
- Premier sous-menu : **Campagnes** (Burnaby, Vaughan).
- **Gestion dans Notion** (mise à jour du 2026-12-03, demande de Martin) : base **Menu du
  site** sous la page de rédaction, une ligne par lien (libellés FR et EN, liens FR et EN,
  « Sous-menu de », ordre, statut Brouillon › Approuvé › Publié, ou Retiré). La vérification
  horaire de Ti-Joe (jours ouvrables, 8 h à 18 h) repère les lignes « Approuvé », régénère
  `menu.json` avec `site/scripts/menu-depuis-notion.mjs` (qui refuse un parent absent, un
  sous-menu de moins de 2 liens, un lien dans la mauvaise langue) et ouvre une PR. À la
  fusion, le workflow « Recopie Notion » passe les lignes à « Publié ». Notion est la source
  du menu : une modification directe de `menu.json` doit être reportée dans la base.

## Conséquences
- Ajouter une page au menu ne demande aucun code : une ligne en FR, une en EN.
- Un seul niveau de sous-menu (pas de méga-menu à colonnes ni de sous-sous-menu) : suffisant
  pour le PoC, et plus simple à utiliser au clavier.

## Alternatives écartées
- Méga-menu à colonnes comme bdc.ca : plus lourd, hors de la portée du PoC.
- Menu au survol de la souris : inaccessible au clavier et sur écran tactile.
