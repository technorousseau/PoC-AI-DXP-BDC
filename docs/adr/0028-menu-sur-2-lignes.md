# 0028. Menu du haut sur 2 lignes, avec méga-menus, comme bdc.ca

- Statut : Accepté
- Date : 2026-12-10
- Décideur : Martin (« ramène les menus comme dans le vrai bdc.ca, qui sont sur 2 lignes dans
  le top menu », 10 décembre 2026, avec une capture d'écran de bdc.ca)
- Remplace en partie : [ADR 0022](0022-menu-et-sous-menus.md) (forme du menu; la gestion dans
  Notion et la validation au build restent)

## Contexte
Le menu du PoC était une seule ligne de 9 entrées avec des sous-menus simples (une liste de
2 à 8 liens). Sur bdc.ca, l'en-tête est sur 2 lignes :
- une petite ligne du haut, à droite : Industries, À propos, Carrières, Nous joindre, puis la
  langue;
- la ligne principale : le logo, 4 grandes entrées (Financement, Consultation, Solutions,
  Ressources) qui ouvrent chacune un méga-menu en colonnes titrées, puis « Rechercher » et un
  bouton « Espace client ».

## Décision
- **Même disposition que bdc.ca**, construite avec nos propres jetons `--poc-*`
  ([ADR 0016](0016-jetons-de-design.md)) et notre propre code (aucun fichier, icône ou nom de
  composant d'un kit de BDC). Logo texte « BDC » du PoC inchangé.
- **Données** : `site/src/data/menu.json` a, pour chaque langue, `haut` (liens simples, 6 au
  plus) et `principal` (6 entrées au plus). Une entrée principale est un lien simple ou un
  méga-menu : 1 à 4 `colonnes`, chacune avec un `titre` facultatif et 1 à 12 `liens`.
  Validé au build (`src/lib/menu.ts`) : même structure FR et EN, aucun lien vers l'autre
  langue; le contrôle de contenu vérifie que chaque lien interne mène à une page (un filtre
  `?sujet=` ou `?type=` de la section Ressources est permis).
- **Contenu** : les colonnes et les libellés reprennent ceux de bdc.ca. Les pages qui existent
  dans le PoC pointent vers le PoC (Prêt aux petites entreprises, campagnes régionales, fusion
  BDC-EDC, À propos, Ressources et ses filtres par défi et par type); les autres pointent vers
  bdc.ca (nouvel onglet, comme tout lien externe). Les campagnes du PoC sont dans une colonne
  « Campagnes régionales » de Solutions, la fusion dans « À la une » de Solutions.
- **« Espace client »** pointe vers la page de présentation de l'Espace client sur bdc.ca : le
  PoC n'a pas de connexion client. **Rechercher** mène à la recherche Pagefind du PoC.
- **Fil d'Ariane** sur une bande gris pâle, comme sur bdc.ca.
- **Accessibilité** : chaque grande entrée est un bouton en divulgation (motif « disclosure »
  de l'APG ARIA, pas de survol), un seul méga-menu ouvert, Échap ferme et rend le focus. Sous
  64rem (mobile, tablette, zoom 200 %), tout passe dans un panneau ouvert par un bouton
  « Menu »; sans JavaScript, le panneau reste visible. Le test axe audite aussi chaque
  méga-menu ouvert (grand écran et panneau mobile) : 0 violation.
- **Notion** : la base « Menu du site » garde une ligne par lien, avec 3 nouvelles propriétés :
  **Zone** (Menu principal ou Ligne du haut), **Colonne FR** et **Colonne EN** (titre de la
  colonne du méga-menu). `site/scripts/menu-depuis-notion.mjs` construit le nouveau format;
  `site/tests/donnees/menu-notion.json` est une copie des lignes de la base, et un test vérifie
  qu'elles redonnent exactement `menu.json`.

## Conséquences
- Le menu ressemble à celui de bdc.ca et peut accueillir beaucoup plus de liens (56 lignes
  dans Notion au lieu de 14) sans encombrer la barre.
- Ajouter une campagne au menu = une ligne dans la colonne « Campagnes régionales ».
- Plus de lignes dans Notion : sur le forfait gratuit, chaque ligne compte dans la limite de
  blocs.

## Alternatives écartées
- Garder une ligne unique avec sous-menus simples : ne ressemble pas à bdc.ca.
- Ouvrir les méga-menus au survol : inaccessible au clavier et sur écran tactile.
