# 0030. Héros selon l'anatomie LEAF de BDC

- Statut : Accepté
- Date : 2026-12-11
- Décideur : Martin (« fais de ton mieux pour le hero, les cartes et le menu pour que cela
  ressemble au maximum au vrai site »; fiche du hero de BDC fournie le 11 décembre 2026)

## Contexte
Le kit LEAF reçu (ADR 0029) ne contient pas le hero. Martin a fourni la fiche interne de BDC
sur la bannière du haut de page (photos d'écran). Elle n'est pas copiée ici : seules les règles
utiles au PoC sont reformulées ci-dessous.

## Décision
Le module `heros` suit l'anatomie de BDC, en 8 éléments :

| Élément LEAF | Champ du PoC | Règle |
|---|---|---|
| Surtitre | `surtitre` (nouveau, facultatif) | En majuscules, au-dessus du titre (produit, catégorie). 32 caractères au plus (bloquant). |
| Titre | `titre` (H1) | Obligatoire. 32 caractères recommandés, 40 au plus. |
| Texte | `accroche` + `intro` | Le titre porte le message, le texte le complète. 65 caractères recommandés, 120 au plus. |
| Crochet | `crochet` (nouveau) | Un avantage clé près du bouton (ex. « Aucune vérification de crédit à cette étape »). 45 caractères au plus (bloquant). |
| Bouton | `bouton` (+ `boutonSecondaire`, nouveau, à contour) | Dit ce qui va se passer, 20 caractères recommandés. Jamais un lien vers une ancre de la page. |
| Image | `image` | Une image, coins arrondis : à droite dès 48rem, sous le texte sur petit écran. Visages dans la zone sûre. |
| Infos | `infos` (nouveau, 3 au plus) | Infos brèves d'une ressource : type et taille d'un document, nombre de questions et durée d'un quiz. |
| Mention | `mention` (+ `mentionLien`, nouveau) | Date limite, conditions; peut être un lien. 65 caractères recommandés. |

- Le crochet et les infos ne vont jamais ensemble, et un bouton secondaire demande un bouton
  principal : le schéma refuse la page sinon.
- Un seul héros par page, en haut, bouton visible sans défiler.
- **Accessibilité** : dans le code, le H1 vient avant le surtitre (le surtitre ne doit pas
  précéder le titre pour les lecteurs d'écran); l'ordre visuel est rétabli en CSS (`order`).
  Ordre de tabulation : bouton principal, bouton secondaire, lien de la mention.
- Petit écran : texte centré, bouton pleine largeur, image dessous. Dès 48rem : texte à
  gauche, image à droite.
- Icônes du crochet et des infos : celles du kit (`check-circle-filled`, `file`, `clock`,
  `download`, `info`), avec un repli du PoC sans le kit.
- Les limites « recommandées » ne bloquent pas, pour ne pas casser les pages existantes;
  les champs nouveaux ont des limites bloquantes.

## Conséquences
- Le prêt aux petites entreprises (FR/EN) passe sa mention « aucune vérification de crédit »
  en crochet, et gagne le surtitre « Financement ». Son bouton mène encore au formulaire de la
  page (une ancre), ce que la règle de BDC déconseille : exception à valider.
- La recopie Notion (`scripts/recopie-notion.mjs`) montre les nouveaux champs.
- Le catalogue des modules (`docs/modules.md`) et la base Notion « Modules » décrivent les
  nouveaux champs.
