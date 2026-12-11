# Kit LEAF de BDC (police, logo, icônes)

Décision : [ADR 0029](../adr/0029-kit-leaf.md). Le kit est dans le dépôt **privé**
`technorousseau/poc-bdc-leaf-prive`. Il ne doit jamais être copié dans ce dépôt public.

## Activer (une seule fois)
1. Dans GitHub, *Settings › Developer settings › Fine-grained tokens › Generate new token* :
   nom « LEAF lecture PoC », accès au seul dépôt `poc-bdc-leaf-prive`, permission
   *Contents : Read-only*.
2. Dans ce dépôt, *Settings › Secrets and variables › Actions › New repository secret* :
   nom `LEAF_JETON`, valeur = le jeton. Ne jamais le coller ailleurs.
3. Relancer le workflow **Déploiement** (*Actions › Déploiement › Run workflow*). Son journal
   affiche « [kit-leaf] Kit LEAF copié : 4 polices, 2 logos, 166 icônes ».

## En local
Cloner le dépôt privé à côté du site, dans `design-prive/` à la racine (ignoré par Git), ou
indiquer son chemin dans la variable `KIT_LEAF`. `npm run build` copie alors la police, le logo
et les icônes. Sans lui, le site garde son apparence de repli.

## Mettre à jour le kit
Remplacer les dossiers `leaf-kit/`, `leaf-contenu/`, `polices/` ou `marque/` dans le dépôt
privé, puis relancer Déploiement. Si de nouvelles icônes sont utilisées dans le site, ajouter
`<Icone nom="…">` avec une icône de repli du PoC entre les balises.

## Ce qui ne doit jamais arriver
- Un fichier du kit (police, logo, SVG d'icône, `leaf-tokens.css`, page du guide) dans ce dépôt,
  une PR, un commentaire, un journal ou un artefact.
- Le dépôt `poc-bdc-leaf-prive` rendu public.
