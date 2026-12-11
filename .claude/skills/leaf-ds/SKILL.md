---
name: leaf-ds
description: Habiller une page ou un module avec le kit LEAF de BDC (police, logo, icônes, jetons) sans jamais copier le kit dans le dépôt public. À utiliser pour « ajoute une icône », « crée un champ de formulaire », « vérifie que ce module suit LEAF ».
---

# Kit LEAF de BDC

Décision : `docs/adr/0029-kit-leaf.md`. Le kit est dans le dépôt **privé**
`technorousseau/poc-bdc-leaf-prive`. Ce dépôt-ci est **public** : n'y copie jamais un fichier,
un extrait, un SVG ou une page du kit, ni dans une PR, un commentaire ou un journal.

## Ce que tu peux faire ici
- **Couleurs, espacements, tailles** : utilise les variables `--poc-*` de
  `site/src/styles/jetons.css` (mêmes valeurs que le kit). Jamais de valeur en dur.
- **Police** : rien à faire, `--police-base` donne Circular XX quand le build a le kit.
- **Icône** : `<Icone nom="nom-du-kit">…icône de repli du PoC…</Icone>`. Le nom est celui du
  fichier SVG du kit (par exemple `search`, `person`, `chevron-down`, `close`, `menu`). Écris
  toi-même l'icône de repli (SVG simple, `aria-hidden="true"`, `currentColor`).
- **Modules marketing** (hero, cartes, menu, bandeaux) : le kit n'en a pas. Garde nos modules.
- **Formulaires** : garde nos champs (`site/src/styles/champs.css`), déjà alignés sur les
  jetons du kit.

## Si le kit est disponible dans `design-prive/` (en local seulement)
Lis seulement le fichier utile (`leaf-kit/INDEX.md`, puis un contrat, un pattern ou une
icône). Applique-le avec nos variables et notre code. N'invente pas de composant hors des
contrats : signale le manque dans la PR, en tes propres mots.

## Rédaction
Suis `docs/normes-contenu.md`. Le guide LEAF de rédaction (dépôt privé) le complète; en cas de
conflit, applique la règle la plus précise et signale-le dans la PR, sans recopier le guide.
