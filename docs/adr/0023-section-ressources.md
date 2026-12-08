# 0023. Section Ressources (articles, guides, modèles, outils, webinaires)

- Statut : Accepté
- Date : 2026-12-08
- Décideur : Martin (« on y va pour tout, exception du test A/B pour l'instant »)

## Contexte
Martin veut savoir comment refaire la section Articles et outils de bdc.ca avec la plateforme
du PoC. L'inventaire de bdc.ca (8 décembre 2026) montre 10 défis comme catégories (démarrer,
stratégie, finances, marketing, employés, opérations, technologie, relève, compétences,
durabilité), plusieurs formats (articles, blogue, guides avec formulaire, modèles à
télécharger, calculatrices et autodiagnostics, webinaires, cours) et des pages de liste par
sujet avec un filtre par sous-sujet. Il n'existe pas de filtre global par sujet **et** par
format.

## Décision
- **Une ressource est une page** de la collection `pages`, avec le gabarit `ressource` et un
  champ `ressource` dans l'en-tête : `type` (article, guide, modele, outil, webinaire),
  `sujet` (les 10 défis de bdc.ca), `resume`, `miseAJour`, `image` et `fichier` (PDF)
  facultatifs, et `inspiration` (page bdc.ca d'origine, non affichée). Le build refuse une
  ressource sans ce champ, un sujet ou un type inconnu.
  Pourquoi pas une collection séparée : la ressource profite ainsi, sans rien de plus, de tout
  ce que les pages ont déjà (FR/EN avec `cleTraduction`, normes de contenu, accessibilité,
  recherche, assistant, Notion, Espace Ti-Joe, programmation, tests A/B).
- **Classement** dans `site/src/data/ressources.json` (sujets et types, libellés FR/EN) :
  ajouter un sujet ou un type ne demande aucun code.
- **Accueil Ressources** (`/fr/ressources/`, `/en/resources/`) : module `ressources` avec
  filtres par sujet et par type, dans le navigateur (aucun serveur), partageables par
  l'adresse (`?sujet=finances&type=modele`). Sans JavaScript, toutes les ressources restent
  affichées. Le nombre de résultats est annoncé aux lecteurs d'écran.
- **Fiche** : surtitre (type et sujet), temps de lecture calculé du texte (180 mots par
  minute) ou nombre de pages du PDF, date de mise à jour, modules de la page, puis 3
  **ressources connexes** choisies automatiquement (même sujet, puis même type).
- **Nouveaux modules réutilisables** (aussi utilisables dans une campagne) :
  `appel-action`, `ressources` (liste filtrable ou filtrée), `avis` (« Cette ressource vous
  a-t-elle aidé? »), `calculatrice-pret`. Le module `formulaire` existant reçoit
  `telechargement` : un **guide** se télécharge après l'envoi, et le contact arrive dans
  HubSpot (formulaire « Campagne PoC », propriété `campagne_poc` = `ressource-<clé>`).
- **Mesure GA4** (après consentement, file d'attente de `scripts/mesure.ts`) : événements
  préfixés `ressource_` (`ressource_lue`, `ressource_telechargee`, `ressource_inscription`,
  `ressource_avis`, `ressource_filtre`, `ressource_outil_utilise`). Une seule balise GTM les
  envoie tous (déclencheur : nom d'événement qui commence par `ressource_`).
- **Formbricks** : une réponse « Non » déclenche l'action `ressource-avis-non`; un sondage
  relié à cette action dans Formbricks s'ouvre (rien ne se passe tant qu'il n'existe pas).
- **Assistant du site** : les ressources sont dans son corpus sans réglage (toutes les pages
  publiées y sont).
- **Notion** : pas de nouvelle base. La base **Contenus** reçoit l'option de gabarit
  `ressource`, les propriétés **Type de ressource** et **Sujet**, la vue **Ressources** et le
  modèle **Nouvelle ressource**. Le flux Brouillon › À réviser › Approuvé › Publié, la
  vérification horaire de Ti-Joe et la recopie (ADR 0021) fonctionnent donc sans ajout.
- **Menu** : entrée « Ressources / Resources » (ordre 35), aussi dans la base Notion « Menu
  du site ».
- **Contenu de l'échantillon** : 13 ressources FR/EN sur 6 sujets, **réécrites dans nos
  mots** (jamais copiées de bdc.ca), sans statistique. Les 8 PDF (2 guides, 2 modèles, en FR
  et en EN) sont des documents originaux de démonstration, produits pour le PoC.

## Conséquences
- Une nouvelle ressource suit le même chemin qu'une campagne : Notion ou Espace Ti-Joe,
  PR FR/EN avec aperçu, approbation par une personne.
- Les PDF sont publics dans `site/public/fichiers/ressources/` : le formulaire d'un guide
  sert à qualifier le contact, pas à protéger le fichier. Acceptable pour le PoC.
- Le test A/B de l'accueil Ressources est reporté (choix de Martin).
- À faire par Martin : 1 balise GTM (voir `docs/runbooks/ressources.md`); facultatif, un
  sondage Formbricks relié à `ressource-avis-non`.
