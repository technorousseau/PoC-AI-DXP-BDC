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
4. Après la fusion, le workflow « Médiathèque vers Notion » l'ajoute à la base Notion
   « Médiathèque » (aperçu compris).

### Une image gratuite et sans enjeu de droits
Le plus sûr est une **illustration originale** créée pour le PoC (dessin vectoriel, aucune
personne, aucun logo ni marque) : elle appartient au projet, sans licence à respecter. C'est
le cas de `aluminerie` (campagne aluminium de la région de Québec), de `borne-recharge` et de
`usine-fabrication`. Autre option : une image du domaine public ou sous licence CC0, en notant
l'adresse de la source et la licence dans `droits`. Les banques d'images gratuites (Unsplash,
Pexels) ont leurs propres conditions et ne sont pas joignables depuis l'environnement de Ti-Joe.

## Utiliser une image dans une page

L'identifiant d'une image est affiché sous son titre dans la page Médiathèque
(ex. `usine-fabrication`). Trois façons de l'utiliser :

| Où | Dans l'en-tête de la page | Dans Notion (modèle « Nouvelle campagne ») |
|---|---|---|
| Image du héros | module `heros` : `image: usine-fabrication` | Héros > Image |
| Image d'une carte | dans `cartes` : `image: usine-fabrication` sur la carte | Cartes > « image : » sur la ligne |
| Image avec légende, n'importe où | `{ type: image, image: usine-fabrication, legende: "…", format: 21/9 }` (16/9, 21/9, 4/3 ou 1/1) | Section « Image avec légende » |

### Taille à viser selon l'usage

| Usage | Proportion affichée | Taille conseillée de l'original |
|---|---|---|
| Image du héros | 4/3 (environ 40 % de la largeur sur ordinateur, pleine largeur sur mobile) | 2 400 × 1 800 px (minimum 1 600 × 1 200 px) |
| Carte, image avec légende | 16/9 par défaut (21/9, 4/3 ou 1/1 au choix) | 2 400 px de large (minimum 1 600 px) |

Le site recadre selon la proportion et garde le sujet visible grâce au point focal : une
même image peut donc servir au héros et à une carte. Le site produit lui-même les versions
480 à 1 600 px en AVIF et WebP. Exemple d'image de héros : `borne-recharge`.

Dans Notion, pas besoin de recopier l'identifiant : tapez `@` puis le nom de l'image à
l'endroit voulu, elle vient de la base Notion « Médiathèque » (voir
[configurer-notion.md](configurer-notion.md#choisir-une-image-de-la-médiathèque-dans-notion)).

Le plus simple depuis le site : bouton **Utiliser cette image** dans la Médiathèque. Il ouvre l'Espace
Ti-Joe avec une demande déjà remplie; il suffit d'indiquer la page et l'endroit. Ti-Joe
ajoute l'image en français et en anglais dans une PR.

Le texte alternatif vient toujours de la fiche (FR ou EN selon la page), jamais de la page.
Un identifiant inconnu fait échouer le build (rien n'est publié); une image expirée est
masquée et signalée.
