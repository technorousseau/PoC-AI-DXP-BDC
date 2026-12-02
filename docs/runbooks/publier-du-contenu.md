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
