# 0017. Normes de contenu BDC.ca appliquées au build

- Statut : Accepté
- Date : 2026-12-03
- Décideur : Martin

## Contexte
Martin a reçu le 3 décembre 2026 les normes d'intégration de contenu de BDC.ca (typographie
FR/EN, liens, images, analytique). Dans un CMS, l'intégrateur les applique à la main, page
par page.

## Décision
- Les normes sont écrites dans [`docs/normes-contenu.md`](../normes-contenu.md) et ajoutées
  aux règles de Ti-Joe (`CLAUDE.md`, règle 8) et aux compétences `publier-page` et
  `verifier-conformite`.
- Tout ce qui est mécanique est appliqué **automatiquement au build** par
  `site/integrations/typographie.mjs` : espaces insécables, ponctuation française,
  pourcentages, tirets, mots composés et téléphones non coupés, civilités, mots orphelins,
  liens externes et documents, `<strong>`, `title` des images.
- `npm run test:content` bloque les écarts vérifiables (image sans `alt`, saut de niveau de
  titre, `<b>`, ponctuation) et signale les autres en avertissement (titres en « Title Case »
  ou avec deux-points, nombres en lettres, téléphones mal formatés, italique).

Martin a confirmé le 3 décembre 2026 que la règle française sans espace avant `: ; ! ?` ni
dans les guillemets est voulue (norme BDC.ca).

## Conséquences
- Les personnes qui rédigent (Notion, Espace Ti-Joe) n'ont pas à saisir d'insécables :
  le site est conforme même si la source ne l'est pas.
- Ce qui demande du jugement (majuscules des titres, nombres en chiffres, noms de
  personnes) reste à la rédaction et à la relecture.
- La partie analytique (variables de section et de contexte) est à confirmer avec
  l'équipe analytique avant d'être branchée dans GA4.
