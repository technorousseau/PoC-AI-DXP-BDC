# 0031. Accordéon des questions fréquentes selon la fiche LEAF de BDC

- Statut : Accepté
- Date : 2026-12-11
- Décideur : Martin (fiche « Accordion » de BDC fournie le 11 décembre 2026, après le héros,
  [ADR 0030](0030-heros-leaf.md))

## Contexte
Le module `faq` utilisait `details`/`summary`, avec un « + » rouge. Martin a fourni la fiche
interne LEAF de l'accordéon (photos d'écran). Elle n'est pas copiée ici : seules les règles
utiles au PoC sont reformulées.

## Décision
- **Anatomie** : un titre, un bouton icône « + » qui tourne en « × » à l'ouverture, la réponse,
  et un trait entre les lignes. Fond transparent : une couleur de fond va sur le conteneur.
- **Comportement** : toute la ligne ouvre ou ferme la réponse. Les réponses restent ouvertes
  jusqu'à ce qu'on les ferme, sauf si `fermerLesAutres: true`. 2 questions au moins (bloquant).
  Les titres et réponses passent à la ligne, sans troncature ni défilement interne.
- **Mise en page** : sur mobile, pleine largeur. Dès 64rem, variante « pleine largeur » pour les
  pages marketing : titre de la section à gauche, accordéon à droite, titres des questions plus
  grands. Réponses limitées à environ 75 caractères par ligne.
- **Animation** : courte transition de hauteur et rotation de l'icône, désactivées si le
  visiteur demande moins de mouvement.
- **Accessibilité (motif ARIA Accordion)** : chaque titre est un `button` avec `aria-expanded`
  et `aria-controls`, dans un titre H3 (ou H4 avec `niveauTitre: 4`); les lignes sont dans une
  liste `ul`/`li`; chaque réponse est une région nommée par son titre. Ordre de tabulation :
  titre 1, liens de la réponse ouverte, titre 2, etc.
- **Sans JavaScript**, toutes les réponses restent visibles. Le script les replie avec
  `hidden="until-found"` : la recherche dans la page (Ctrl+F) ouvre la bonne réponse.
- **Rédaction** (recommandé, non bloquant) : titres courts en minuscules sauf le premier mot,
  30 caractères visés, construction parallèle; réponses en phrases complètes, l'essentiel
  d'abord, découpées en paragraphes courts.

## Conséquences
- Les données structurées FAQPage (ADR 0027) ne changent pas.
- Le catalogue des modules (`docs/modules.md`) et la fiche Notion « Questions fréquentes »
  décrivent les nouvelles options.
- Les questions du prêt aux petites entreprises dépassent 30 caractères : à raccourcir si
  l'équipe de contenu le souhaite (non bloquant).
