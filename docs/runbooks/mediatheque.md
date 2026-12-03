# Utiliser la Médiathèque

Décision : [ADR 0020](../adr/0020-mediatheque.md). Page : www.pocbdc.info/fr/mediatheque/
(ou /en/media-library/), avec le mot de passe du site.

## Régler le point focal d'une image
1. Ouvrir la Médiathèque et cliquer « Régler le point focal » sous l'image.
2. Cliquer sur le sujet de l'image (ou utiliser les flèches du clavier, Maj + flèche pour
   aller plus vite, ou les champs Horizontal et Vertical).
3. Vérifier les aperçus : bannière 16:9, carré, portrait.
4. Cliquer « Demander à Ti-Joe d'enregistrer » : l'Espace Ti-Joe s'ouvre avec la demande déjà
   écrite. Se connecter si nécessaire, puis envoyer. Ti-Joe ouvre la PR avec un aperçu.
   Autre possibilité : « Copier la ligne YAML » et modifier la fiche dans GitHub.

## Ajouter une image
1. Vérifier les droits : source et licence connues, date d'expiration. Aucune photo de
   personne réelle sans autorisation écrite.
2. Dans GitHub, dossier `site/src/assets/medias/`, « Add file > Upload files » : déposer
   l'image (JPEG ou PNG, 2 000 px de large ou plus) et sa fiche YAML du même nom (modèle dans
   `LISEZMOI.md` du dossier). Ou demander à Ti-Joe d'ajouter la fiche dans une PR.
3. Le build vérifie la fiche, convertit l'image en AVIF et WebP et l'ajoute à la Médiathèque.

## Utiliser une image dans une page
Dans l'en-tête de la page, module `heros` : `image: identifiant-de-l-image`.
