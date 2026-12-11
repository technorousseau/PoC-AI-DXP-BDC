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

## Ajouter une page au menu

Le menu du haut est sur 2 lignes, comme bdc.ca : une petite ligne du haut (Industries, À
propos, Carrières, Nous joindre) et le menu principal (Financement, Consultation, Solutions,
Ressources), dont chaque entrée ouvre un méga-menu en colonnes
([ADR 0028](../adr/0028-menu-sur-2-lignes.md)). Il se gère dans la base Notion **Menu du site**
([mode d'emploi](configurer-notion.md#gérer-le-menu-du-site)). On peut aussi le demander à
Ti-Joe, dans l'Espace Ti-Joe ou dans « Notes pour Ti-Joe » d'une page Notion :

- « Ajoute la campagne de Mississauga dans Solutions, colonne Campagnes régionales. »
- « Mets la page de la fusion dans À la une de Financement. »
- « Ajoute une colonne Événements au méga-menu Ressources avec la page du webinaire. »

Ti-Joe modifie le menu en français et en anglais (et la copie des lignes Notion) et ouvre une
PR avec un aperçu. Limites : 6 entrées au menu principal, 4 colonnes par méga-menu, 12 liens
par colonne, 6 liens dans la ligne du haut.

