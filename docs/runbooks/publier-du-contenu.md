# Publier du contenu

## Par Ti-Joe (recommandé)

1. Écrivez à Ti-Joe : dans un ticket GitHub avec `@ti-joe …`, dans le projet Claude
   « Ti-Joe Connaissant », ou (bientôt) dans l'Espace Ti-Joe du site.
   Exemple : « @ti-joe publie une page sur l'étude défense à partir de la page Notion
   "Étude défense" ».
2. Ti-Joe pousse ses changements sur une branche `claude/…` et répond dans le ticket avec un
   résumé, le coût de la tâche et un lien **« Create PR »** : cliquez-le pour ouvrir la PR
   (premier contrôle humain). La PR contient les deux langues et les points à valider.
3. Les contrôles qualité tournent automatiquement. Corrigez ou demandez à Ti-Joe.
4. La personne responsable (CODEOWNERS) approuve et fusionne : le workflow « Déploiement »
   publie sur le CDN en quelques minutes.

Pour rédiger dans Notion (base « Contenus », statuts, propriétés) : voir
[configurer-notion.md](configurer-notion.md).

## Bien référencée, facile à citer

Chaque page a une description de 70 à 160 caractères, un titre court (champ `titreSeo` si le
titre dépasse 54 caractères) et, idéalement, un résumé `enBref` de 1 ou 2 phrases affiché sous
le héros. Le reste (canonique, hreflang, Open Graph, données structurées, date de mise à jour,
plan du site) est automatique. Détail : [SEO et GEO](../seo-geo.md). Le contrôle de la PR
bloque une page qui ne respecte pas les règles, et le tableau [Santé du site](sante-du-site.md)
liste les recommandations.

## Publication à une date précise

Mettez `publication:` (et éventuellement `expiration:`) dans l'en-tête de la page. Le site
étant statique, lancez le workflow « Déploiement » (Actions > Déploiement > Run workflow)
à l'heure prévue. Un déploiement planifié automatique sera ajouté si le besoin se confirme.

## Bouton d'arrêt

Settings > Secrets and variables > Actions > Variables : `PUBLICATION_ACTIVE = false`
bloque toute publication. Remettre `true` (ou supprimer) pour reprendre.

## Retour en arrière

Annulez la PR fautive (« Revert » dans GitHub) et fusionnez l'annulation : le site
précédent est republié. Les versions S3 sont aussi conservées 30 jours.

## Ajouter une page au menu ou créer un sous-menu

Le menu du haut se gère dans la base Notion **Menu du site** ([mode d'emploi](configurer-notion.md#gérer-le-menu-du-site),
[ADR 0022](../adr/0022-menu-et-sous-menus.md)). On peut aussi le demander à Ti-Joe, dans
l'Espace Ti-Joe ou dans « Notes pour Ti-Joe » d'une page Notion :

- « Ajoute la page À propos de la fusion au menu, après À propos. »
- « Crée un sous-menu Annonces avec la page de la fusion et celle des campagnes. »
- « Ajoute la campagne de Mississauga au sous-menu Campagnes. »

Ti-Joe modifie le menu en français et en anglais et ouvre une PR avec un aperçu. Un
sous-menu contient de 2 à 8 liens; un seul niveau de sous-menu.

