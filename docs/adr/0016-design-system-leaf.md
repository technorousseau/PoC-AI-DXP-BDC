# 0016. Design system LEAF de BDC

- Statut : Accepté
- Date : 2026-12-02
- Décideur : Martin (accord de BDC pour utiliser le kit dans ce dépôt); Claude (mise en œuvre)

## Contexte
Jusqu'ici, les couleurs et tailles du site (`site/src/styles/jetons.css`) étaient des
approximations du site public. Martin a reçu de BDC le kit LEAF a32.0.0-t7.11.0
(@leaf/angular 32.0.0, @leaf/design-tokens 7.11.0) : 656 jetons `--bdc-*`, 167 icônes SVG,
13 contrats de composants (bouton, alerte, champs de formulaire) et des patrons.
Le manifeste du kit indique `audience: internal-poc` et `externalPublicationApproved: false`.
Le dépôt étant public, Martin a obtenu l'accord de BDC avant l'intégration (2 décembre 2026).

## Décision
- Le kit est versionné tel quel dans `design/leaf/` (référence pour Ti-Joe et les humains;
  ne pas le modifier, le remplacer en entier à chaque nouvelle version).
- `site/src/styles/leaf-tokens.css` est une copie exacte de `design/leaf/leaf-tokens.css`.
- `site/src/styles/jetons.css` importe les jetons LEAF et associe les rôles du site
  (`--couleur-*`, `--taille-*`, `--esp-*`, `--rayon`) aux jetons sémantiques LEAF.
  Les composants du site utilisent ces alias ou directement les variables `--bdc-*`.
- Composants qui suivent leur contrat LEAF : bouton (`.bouton` = variante brand,
  `.bouton--outline`, `.bouton--filled`, variante plain pour « Voir la version nationale »),
  alerte (module `alerte`, ton info) et champ texte (infolettre).
- Les modules sans contrat LEAF (héros, cartes, régional, pied de page, en-tête) utilisent
  uniquement des jetons LEAF; leur mise en page reste celle du prototype.

## Conséquences
- La couleur de marque devient le rouge BDC (`--bdc-color-bg-fill-brand`, #ee0202); les
  liens suivent LEAF (couleur du texte, soulignés).
- La police Circular (`CircularXX`) est sous licence et n'est pas fournie : la pile LEAF
  se rabat sur la police du système. À ajouter si BDC fournit les fichiers web.
- Écart volontaire au contrat Alert : `<aside aria-label>` au lieu de `role="banner"`, pour
  ne pas créer un second repère « banner » (règle axe `landmark-no-duplicate-banner`).
  À signaler à l'équipe LEAF.
- Blanc sur rouge brand : contraste 4,52:1, juste au-dessus du seuil AA (4,5:1). Le rouge
  n'est donc jamais utilisé pour du texte sur fond gris (#f7f6f6, 4,19:1).
- Un écart entre une maquette et le kit se signale selon `design/leaf/GAPS.md`; on
  n'invente pas de composant.

## Alternatives écartées
- Rendre le dépôt privé : inutile une fois l'accord de BDC obtenu.
- Réécrire les composants en Angular (@leaf/angular) : le site est statique (Astro, sans
  JavaScript côté client pour l'affichage); les contrats sont reproduits en HTML et CSS.
