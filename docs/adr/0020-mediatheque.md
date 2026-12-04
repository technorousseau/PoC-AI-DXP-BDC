# 0020. Médiathèque du site : DAM léger avec point focal

- Statut : Accepté (complète l'ADR 0009)
- Date : 2026-12-03
- Décideur : Martin (option « Médiathèque du site (gratuit) », préférée à Cloudinary et à Directus)

## Contexte
Martin veut un DAM et un éditeur d'images : conversion en WebP et point focal. L'ADR 0009
avait remplacé Digizuite par un dossier Git, sans interface ni recadrage.

## Décision
- **Fiches validées au build** : chaque image de `site/src/assets/medias/` a une fiche YAML
  (titre, textes alternatifs FR/EN, région, secteur, mots-clés, droits, expiration,
  `point_focal`). Une fiche incomplète fait échouer le build.
- **Conversion automatique** : le composant `Media.astro` produit l'AVIF et le WebP en
  4 largeurs (480 à 1600 px) avec `srcset`; aucune conversion manuelle.
- **Point focal** : appliqué à chaque recadrage (`object-fit: cover` et `object-position`),
  pour garder le sujet visible en 16:9, en carré ou en portrait.
- **Page Médiathèque** (/fr/mediatheque/, /en/media-library/, site protégé, non indexée) :
  recherche, droits, alertes d'expiration (90 jours), éditeur de point focal (clic, flèches
  du clavier ou champs numériques) avec aperçus des recadrages.
- **Enregistrement par Ti-Joe** : l'éditeur prépare la demande dans l'Espace Ti-Joe, qui
  ouvre une PR (compétence `gerer-images`). Rien ne change sans approbation.
- **Expiration** : une image expirée n'est plus affichée sur le site.
- **Utilisation dans les pages** (mise à jour du 2026-12-03, demande de Martin) : par
  identifiant, dans le héros, dans les cartes et dans le module `image` (légende, format
  16/9, 21/9, 4/3 ou 1/1). Bouton « Utiliser cette image » dans la Médiathèque vers une
  demande préremplie à Ti-Joe; champ Image dans le modèle Notion de campagne.
- **Choisir une image à même Notion** (mise à jour du 2026-12-04, demande de Martin) : base
  Notion « Médiathèque » (une ligne par fiche, aperçu en couverture, textes alternatifs,
  droits, expiration, vue Galerie). Elle est recopiée du dépôt par le workflow
  « Médiathèque vers Notion » (`site/scripts/medias-vers-notion.mjs`) à chaque changement
  de `site/src/assets/medias/` sur main; une fiche supprimée passe à « Retirée du site ».
  Dans une page de Contenus, le rédacteur mentionne l'image (@identifiant) dans la section
  (héros, carte, image avec légende) et peut l'ajouter à la propriété « Images » (relation,
  qui affiche aussi « Utilisée dans » côté Médiathèque). Ti-Joe lit l'identifiant de la
  page mentionnée. Sens unique dépôt → Notion : Git reste la source (ADR 0003); une image
  s'ajoute encore par GitHub ou par Ti-Joe.
- Premier usage : image du héros de la campagne Burnaby (illustration générée pour le PoC,
  sans personne).

## Conséquences
- Aucun coût ni nouvel outil; tout est versionné dans Git.
- Ajouter une image passe encore par GitHub (glisser-déposer) ou par Ti-Joe dans une PR;
  un téléversement depuis la Médiathèque pourra venir ensuite.
- Pas de retouche (luminosité, rognage libre) : à faire avant le dépôt si nécessaire.
