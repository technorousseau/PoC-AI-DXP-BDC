# SEO et GEO

Comment le site se rend lisible pour les moteurs de recherche (SEO) et pour les moteurs de
réponse IA (GEO : ChatGPT, Perplexity, AI Overviews de Google, Claude). Décision : [ADR 0027](adr/0027-seo-geo-sante-du-site.md).
État en continu : [Santé du site](https://www.pocbdc.info/fr/sante-du-site/) ([guide](runbooks/sante-du-site.md)).

## Aujourd'hui : prototype non indexé
Le site est protégé par mot de passe, en `noindex` (balise et en-tête `X-Robots-Tag`) et
`robots.txt` bloque tout. Rien n'apparaît dans Google ni dans les moteurs IA : c'est voulu.
Tout ce qui suit est en place pour la production et vérifié à chaque PR.

## Ce que chaque page contient (automatique)
| Élément | Où | Règle |
|---|---|---|
| Titre « Page \| BDC » | `<title>` | 60 caractères au plus; sinon `titreSeo` dans l'en-tête de la page |
| Description | `<meta name="description">` | 70 à 160 caractères |
| Un seul H1, langue `fr-CA`/`en-CA` | gabarit | contrôlé au build |
| Adresse canonique | `<link rel="canonical">` | la page elle-même (variantes : l'adresse publique) |
| Versions linguistiques | hreflang `fr-CA`, `en-CA`, `x-default` (français) | les deux pages se citent |
| Aperçu de partage | Open Graph + carte Twitter | image du héros 1200 x 630, sinon `partage-bdc.png` |
| Données structurées | JSON-LD schema.org | Organization, WebPage/Article, BreadcrumbList, FAQPage, BankOrCreditUnion |
| Date de mise à jour | « Page mise à jour le … » + `dateModified` | dernier commit de la page (ressources : `miseAJour`) |
| Résumé « En bref » | champ `enBref` (facultatif) | 1 ou 2 phrases sous le héros, 40 à 320 caractères |

Fichiers du site : `/sitemap.xml` (pages, versions FR/EN, dates) et `/llms.txt` (sommaire
pour les moteurs IA), générés à chaque build.

## Écrire pour être cité par un moteur IA
- Mettre la réponse en premier : un « En bref » qui se lit seul, sans le reste de la page.
- Des intertitres en questions quand c'est naturel (« La fusion a-t-elle déjà eu lieu? »).
- Des chiffres sourcés et datés (règle 3 de Ti-Joe), en phrases complètes.
- Une FAQ en module `faq` plutôt qu'en texte libre : elle devient une FAQPage structurée.

## robots.txt prévu pour la production
À activer seulement au lancement public, avec le retrait du mot de passe et du `noindex` :

```
User-agent: *
Allow: /
Disallow: /fr/ti-joe/
Disallow: /en/ti-joe/
Disallow: /variantes/
Disallow: /ab/

# Moteurs de réponse IA : autorisés pour la recherche et les citations.
User-agent: OAI-SearchBot
User-agent: PerplexityBot
User-agent: Claude-SearchBot
Allow: /

# Entraînement des modèles : décision de BDC à prendre (bloqué par défaut ici).
User-agent: GPTBot
User-agent: ClaudeBot
User-agent: Google-Extended
User-agent: CCBot
Disallow: /

Sitemap: https://www.bdc.ca/sitemap.xml
```

## Après le lancement
- Google Search Console et Bing Webmaster Tools (gratuits) : indexation, requêtes, erreurs.
- Citations IA : une liste de 10 à 20 questions types posées chaque mois à ChatGPT,
  Perplexity et Claude; noter si BDC est cité et avec quelle page.
