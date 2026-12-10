# 0027. SEO, GEO et tableau de bord « Santé du site »

- Statut : Accepté
- Date : 2026-12-10
- Décideur : Martin (« Corrections + tableau de bord », 10 décembre 2026)

## Contexte
Martin veut savoir ce qu'il peut améliorer pour le référencement (SEO) et pour la visibilité
dans les moteurs de réponse IA (GEO : ChatGPT, Perplexity, AI Overviews de Google, Claude),
comment savoir que tout est en règle, et voir l'état du site dans un tableau de bord.

Diagnostic des 74 pages du build (10 décembre 2026) : hreflang sans la page elle-même ni
`x-default`; 57 pages sans adresse canonique et 16 qui pointaient vers bdc.ca; aucun plan du
site; 17 titres de plus de 60 caractères; 5 descriptions trop courtes; aucune balise Open Graph;
aucune donnée structurée; pas de `llms.txt`; pas de date de mise à jour visible hors ressources.

Le site reste un prototype protégé et en `noindex` (ADR 0011) : Google et les moteurs IA ne le
voient pas. Les corrections préparent la production et se mesurent avec nos propres contrôles.

## Décision
1. **SEO dans le gabarit** (`Base.astro`) : canonique sur le site (la page elle-même; l'adresse
   publique pour les variantes régionales et B), hreflang `fr-CA` + `en-CA` + `x-default`
   (français), Open Graph et carte de partage (image du héros recadrée 1200 x 630, sinon
   `partage-bdc.png`), titre « Page | BDC » de 60 caractères au plus (champ `titreSeo` si le
   titre est long), `sitemap.xml` généré avec les versions linguistiques et la date de mise à jour.
2. **GEO** : données structurées JSON-LD schema.org (Organization, WebPage ou Article avec
   `dateModified`, BreadcrumbList, FAQPage quand la page a un module `faq`, BankOrCreditUnion
   pour le centre d'une campagne régionale); date « Page mise à jour le » visible (date du
   dernier commit de la page, ou `miseAJour` d'une ressource); champ facultatif `enBref`
   (réponse courte sous le héros); `llms.txt` généré des pages publiées.
3. **Contrôle bloquant en CI** : `tests/seo-geo.mjs` (règles dans `tests/sante/regles-seo-geo.mjs`)
   et audits SEO de Lighthouse (titre, description, hreflang, canonique, texte des liens).
4. **Tableau de bord « Santé du site »** (`/fr/sante-du-site/`, `/en/site-health/`, non indexé) :
   le workflow « Santé du site » scanne le site en ligne chaque nuit et après chaque mise en
   ligne (axe-core, règles SEO/GEO, Lighthouse sur 4 pages types, liens) et publie
   `sante/donnees/rapport.json` + `historique.json` dans le compartiment du site. Chaque
   problème a un bouton « Demander à Ti-Joe » qui ouvre l'Espace Ti-Joe avec la demande rédigée.

La grille GEO est la nôtre : il n'existe pas de norme officielle. Les pratiques retenues
(données structurées, réponses courtes, dates, chiffres sourcés, contenu rendu côté serveur)
font consensus; `llms.txt` coûte presque rien mais son effet n'est pas prouvé.

## Conséquences
- Plus de canonique vers bdc.ca : en production, chaque page remplace celle de bdc.ca.
  `sourceOriginale` reste dans le contenu pour la comparaison avant/après.
- Les workflows clonent tout l'historique Git (`fetch-depth: 0`) pour dater chaque page.
- Le déploiement n'efface plus `sante/donnees/` (exclu du `sync --delete`).
- Gratuit : GitHub Actions et quelques Ko dans S3. Aucun service externe.
- Limites affichées sur la page : accessibilité réelle (clavier, lecteur d'écran), classement
  Google/Bing (Search Console et Bing Webmaster Tools après le lancement), citations par les
  moteurs IA (questions types chaque mois après le lancement), données terrain des visiteurs.
