# 0029. Kit LEAF de BDC dans un dépôt privé : police Circular, logo et icônes

- Statut : Accepté
- Date : 2026-12-11
- Décideur : Martin (« voici le nouveau design kit fourni, peux-tu l'appliquer sur le PoC »;
  « le dépôt demeure public »; choix « petit dépôt privé pour le kit », 11 décembre 2026)
- Remplace en partie : [ADR 0016](0016-jetons-de-design.md) (police du système) et
  [ADR 0028](0028-menu-sur-2-lignes.md) (logo texte et icônes du menu)

## Contexte
BDC a fourni pour le PoC le kit LEAF 0.2.0 (jetons, contrats de composants de formulaire,
patterns, icônes), un guide de rédaction LEAF et la police Circular XX avec le logo BDC. Les
conditions d'utilisation sont écrites dans le kit : usage par le fournisseur pour la preuve de
concept, tous les éléments utilisables, **aucune redistribution ni partage**. Ce dépôt est
public et le reste : il ne peut donc contenir aucun fichier du kit.

## Décision
- **Le kit vit dans un dépôt privé**, `technorousseau/poc-bdc-leaf-prive`, tel que reçu (ne pas
  le modifier; une nouvelle version remplace le dossier). Il n'est jamais copié dans ce dépôt,
  dans une PR, un commentaire, un journal ni un artefact de workflow.
- **Au build** : les workflows Déploiement et Aperçu récupèrent ce dépôt dans `design-prive/`
  avec le secret `LEAF_JETON` (jeton en lecture seule sur ce seul dépôt). Le script
  `site/scripts/kit-leaf.mjs` (lancé avant `build`, `dev` et `check`) copie la police dans
  `site/public/polices/`, le logo dans `site/src/assets/marque/` et les icônes dans
  `site/src/assets/icones/`. Ces dossiers sont dans `.gitignore`.
- **Sans le kit** (contrôle Qualité, Ti-Joe, clone public, secret absent) : le site se construit
  quand même avec la police du système, le logo texte « BDC » et les icônes du PoC. Le
  contrôle Qualité construit volontairement sans le kit, parce que son artefact `site-dist`
  est téléchargeable.
- **Jetons** : les valeurs de nos `--poc-*` sont identiques à celles du kit (comparées le
  11 décembre 2026); seule la police change (`CircularXX`, puis la police du système).
  `--poc-color-text-secondary` reste plus foncé que le kit pour le contraste
  ([ADR 0018](0018-niveau-accessibilite.md)).
- **Icônes** : composant `Icone.astro` (icône du kit si présente, sinon l'icône du PoC placée
  entre ses balises). Décoratives, couleur du texte.
- **Modules marketing** (hero, cartes, menu) : le kit n'en contient pas. Ils restent les nôtres,
  habillés avec la police, le logo et les icônes du kit et rapprochés du style de bdc.ca (pas de
  gros filets rouges sous le hero ni sur les cartes).
- **Rédaction** : le guide LEAF (dans le dépôt privé) complète
  [docs/normes-contenu.md](../normes-contenu.md); on le paraphrase, on ne le recopie pas.

## Conséquences
- Le site en ligne (protégé par mot de passe) affiche la police Circular et le vrai logo.
- Martin garde le dépôt privé privé, et donne accès au kit seulement aux personnes du PoC.
- Nouvelle version du kit : remplacer les dossiers dans le dépôt privé, puis relancer
  Déploiement. Runbook : [kit-leaf.md](../runbooks/kit-leaf.md).
