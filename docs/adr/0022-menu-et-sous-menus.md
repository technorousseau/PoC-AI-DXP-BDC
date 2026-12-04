# 0022. Menu du haut et sous-menus

- Statut : Accepté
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
- **Modification** : par une demande à Ti-Joe (Espace Ti-Joe, `@ti-joe` ou note dans une
  page Notion), compétence `publier-page`, toujours par PR approuvée.
- Premier sous-menu : **Campagnes** (Burnaby, Vaughan).

## Conséquences
- Ajouter une page au menu ne demande aucun code : une ligne en FR, une en EN.
- Un seul niveau de sous-menu (pas de méga-menu à colonnes ni de sous-sous-menu) : suffisant
  pour le PoC, et plus simple à utiliser au clavier.

## Alternatives écartées
- Méga-menu à colonnes comme bdc.ca : plus lourd, hors de la portée du PoC.
- Menu au survol de la souris : inaccessible au clavier et sur écran tactile.
