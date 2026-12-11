# Normes de contenu du site

Normes de rédaction et d'intégration à respecter sur toutes les pages, en français et en
anglais. Elles reprennent les normes d'intégration de BDC.ca reçues le 3 décembre 2026.
Ti-Joe les suit (règle 8 de `CLAUDE.md`), et la compétence `verifier-conformite` les vérifie.

Depuis le 11 décembre 2026, le guide de rédaction LEAF de BDC (dépôt privé, usage PoC seulement,
[ADR 0029](adr/0029-kit-leaf.md)) complète ces normes : ton, mots approuvés par BDC
(`bdc-word-list.md`), nombres, argent, dates, messages d'erreur, texte alternatif, SEO et GEO.
Les deux concordent sur les points vérifiés (majuscule au premier mot seulement, pas
d'italique pour insister, «guillemets» sans espace en français). En cas de conflit, la règle
la plus précise l'emporte et Ti-Joe le signale dans la PR.

Légende : **auto** = appliqué automatiquement au build (`site/integrations/typographie.mjs`);
**contrôle** = vérifié par `npm run test:content` (erreur bloquante ou avertissement);
**rédaction** = à respecter en écrivant.

## Texte

| Règle | Français | Anglais | Comment |
|---|---|---|---|
| Titres et sous-titres | Majuscule au premier mot seulement (sauf noms propres). Éviter les deux-points. | Idem : pas de « Title Case ». | rédaction, contrôle (avertissement) |
| Puces | Majuscule ou minuscule comme dans le texte d'origine. | Idem | rédaction |
| Guillemets | Sans espace : «Exemple» | "Example" | auto, contrôle |
| Ponctuation : ; ! ? | Sans espace avant : « Exemple: suite » | Idem | auto, contrôle |
| Après un deux-points | Minuscule, sauf nom propre | Majuscule | rédaction |
| Tirets | Demi-cadratin entouré d'espaces : « mot – mot » | Cadratin sans espace : "word—word" | auto |
| Italique | À éviter | À éviter | contrôle (avertissement) |
| Gras | Toujours `<strong>`, jamais `<b>` | Idem | auto, contrôle |
| Majuscules | Internet, Web | Internet, Web; English, French; mois et jours avec majuscule | rédaction, contrôle (avertissement EN) |
| Montants | 100 000,99 $ | $100,000.99 | rédaction; insécables auto |
| Pourcentages | 100 % (espace insécable) | 100% (sans espace) | auto, contrôle |
| Nombres | Toujours en chiffres : « 10 entreprises », jamais « dix entreprises » | "10 businesses" | rédaction, contrôle (avertissement) |
| Insécables | Un nombre reste collé au mot qui le suit ou le précède (« en 2010 », « 23 novembre 2017 ») | Idem | auto |
| Mots composés | Jamais coupés en fin de ligne (« centre-ville ») | Idem | auto (classe `.insecable`) |
| Téléphones | Format 1-888-463-6232, jamais coupé | Idem | rédaction, auto, contrôle (avertissement) |
| Personnes | Prénom et nom insécables; « M. Tremblay », « M<sup>me</sup> Tremblay » (exposant) | "Mr. Smith", "Ms. Smith" | auto pour M., Mme, Dr; rédaction pour les noms |
| Mots orphelins | Le dernier mot court d'un paragraphe reste avec le précédent | Idem | auto |
| Liens externes et documents | Nouvel onglet; « (PDF) », « (Word) », « (Excel) » ou « (PowerPoint) » après le lien, hors du lien | Idem | auto |

## Code et accessibilité

- Titres `h1` à `h6` dans l'ordre, sans sauter de niveau (pas de `h3` juste après un `h1`) : **contrôle**.
- Paragraphes : jamais de `<br>` pour faire un paragraphe; pas de `div` pour du texte : **rédaction** (les modules s'en chargent).
- Liens : couleur de lien du site, sauf boutons d'appel à l'action et pages de liens.
- Boutons d'appel à l'action et liens « En savoir plus » : un intitulé explicite pour les
  lecteurs d'écran (le site ajoute le titre de la carte, invisible à l'écran).
- Tableaux (à éviter) : `<thead>` et `<th>` pour les en-têtes.

## Images et vidéos

- Texte alternatif (`alt`) obligatoire pour toute image informative : **contrôle** (erreur).
  Une image décorative a un `alt` vide.
- Le site ajoute un `title` identique au `alt` quand il manque : **auto**.
- Graphiques et tableaux en image : prévoir une version agrandie (au moins 960 px de large)
  avec le lien « Agrandir l'image » / « Enlarge the image ».
- Vidéos : lecteur adapté à l'hébergement (fichier du site, YouTube ou Vimeo), avec
  sous-titres dans la langue de la page.

## Analytique

Chaque page doit pouvoir être classée dans les rapports : type de section et de page
(article, communiqué, témoignage, étude, page d'accueil de section) et contexte (sujet,
secteur, province ou centre). Dans le PoC, ces informations viennent de l'en-tête de la page
(`gabarit`, `region`, sujets) et alimentent GA4. Le détail des variables est à confirmer
avec l'équipe analytique.
