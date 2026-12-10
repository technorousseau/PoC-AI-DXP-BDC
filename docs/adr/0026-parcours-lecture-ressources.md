# 0026. Parcours de lecture des ressources (étapes A, B, C)

- Statut : Accepté
- Date : 2026-12-10
- Décideur : Martin (requis reçus pour la section Ressources, à ajouter au PoC)

## Contexte
L'équipe de contenu classe chaque article de bdc.ca par **catégorie › sous-catégorie**
(un « hub », p. ex. Démarrer › Acheter une entreprise) et par **étape du parcours** :
**A Découverte**, **B Considération**, **C Décision**. L'étape est écrite dans la source de
la page (balise `content_type`, avec `category_level_1` et `category_level_2`). Un outil de
personnalisation commercial (Evergage) affiche ensuite des suggestions pour faire avancer
le lecteur de A vers C, puis vers les solutions de financement et de services-conseils.

Règles reçues :
- Article A : la boîte de droite propose des articles A ou B **non lus** du même hub (3 ou 4).
- Article B : articles B ou C non lus. Exception permise : un article B peut proposer des A
  (p. ex. « 7 étapes pour démarrer »).
- Article C : seulement des solutions (financement, services-conseils), aucune boîte en bas.
- Articles A et B : 3 boîtes en bas : articles transversaux d'autres sections (sans règle
  d'étape), outils pertinents de la boîte à outils, solutions de financement et conseils.

## Décision
- **Classement dans le contenu** : `ressource.sousSujet` (liste dans
  `site/src/data/ressources.json`, le build vérifie qu'il appartient au sujet) et
  `ressource.etape` (`a`, `b`, `c`), tous deux obligatoires. Champs facultatifs :
  `etapesSuggerees` (exception, p. ex. `[a, b]`), `transversaux`, `outils` (3 clés au
  plus) et `solutions` (1 à 4 identifiants de `site/src/data/solutions.json`). Sans
  choix manuel, le build choisit automatiquement.
- **Deux gabarits dans un seul composant** (`Ressource.astro`) : A/B = boîte de droite
  d'articles + 3 zones du bas; C = boîte de droite de solutions seulement.
- **« Non lus » sans serveur ni outil payant** : le build place jusqu'à 8 candidats dans la
  page (même hub d'abord, puis l'étape la plus avancée, puis les plus récents). Le
  navigateur garde l'historique de lecture dans `localStorage` (`bdc_lus`, 200 clés au plus,
  jamais envoyé) **seulement si le visiteur accepte la catégorie Intérêts** (Loi 25), cache
  les articles déjà lus et en montre 3. Sans consentement : les 3 premiers candidats.
  Refuser Intérêts efface l'historique.
- **Balises pour la mesure** : chaque ressource porte `<meta name="type_contenu">`,
  `etape_parcours`, `categorie_niveau_1`, `categorie_niveau_2`, poussées aussi dans la
  couche de données avant GTM. Clic dans une zone : événement GA4 `ressource_parcours_clic`
  (`zone`, `cible`, `etape_cible`), après consentement.
- **Notion** : propriétés **Sous-sujet** et **Étape du parcours** dans la base Contenus,
  recopiées par le workflow « Recopie Notion ».

## Conséquences
- Remplace la personnalisation commerciale pour ce besoin, sans coût, sans JavaScript
  tiers et sans donnée personnelle qui quitte l'appareil.
- Limites du PoC : l'historique est par navigateur (pas entre appareils); les solutions
  pointent vers bdc.ca sauf le prêt aux petites entreprises; le choix est par règles, pas
  par apprentissage. Un hub de démonstration (Acheter une entreprise, 5 articles A, A, B, B,
  C) montre le parcours complet.
