# 0016. Jetons de design du PoC

- Statut : Remplacé en partie par l'[ADR 0029](0029-kit-leaf.md) le 11 décembre 2026 (police Circular XX et logo du kit LEAF, récupérés au build depuis un dépôt privé; les valeurs `--poc-*` restent ici)
- Date : 2026-12-03
- Décideur : Martin

## Décision
- L'apparence du site repose sur nos propres jetons de design, dans
  `site/src/styles/jetons.css` (préfixe `--poc-`) : couleurs relevées sur le site public
  bdc.ca (rouge #ee0202, bleu marine #18303f), espacements, tailles de texte, boutons en
  forme de pilule.
- Aucun fichier, icône, police ou composant d'un design system tiers n'est inclus dans le
  dépôt. Un kit fourni le 2 décembre 2026 a été retiré le 3 décembre 2026, à la demande
  de BDC, ainsi que tout ce qui en dérivait.
- La police est celle du système (aucune police sous licence).

## Conséquences
- Aucun changement visible : les pages sont identiques au pixel près avant et après le
  retrait (vérifié sur 3 pages).
- Toute nouvelle couleur ou taille passe par `jetons.css`, jamais en dur dans un composant.
