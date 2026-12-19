# Architecture du prototype bdc.ca agentique

> Source : proposition d'architecture v1 validée par Martin le 2 décembre 2026, basée sur le
> cahier des exigences de Joël Pomerleau (30 novembre 2026). Ce document est tenu à jour
> par Ti-Joe Connaissant dans la même PR que chaque changement. Les décisions détaillées
> sont dans les [ADR](adr/).

## 1. En bref

Le cahier demande de prouver qu'un système agentique (wiki de rédaction, dépôt de contenu
versionné, génération statique, CDN et agent orchestré par des compétences) peut remplacer
le DXP et le CMS en étant plus rapide, plus souple, plus performant et moins coûteux.

Quatre ajustements par rapport au cahier :

- **Claude remplace Copilot** comme agent. Les « compétences » du cahier sont des Agent
  Skills versionnées dans `.claude/skills/`.
- **Aucune licence d'entreprise** : chaque capacité DXP est couverte par un outil gratuit,
  libre ou natif AWS (section 4).
- **Google Analytics 4 + Google Tag Manager** (conteneur `GTM-NJNQQWKJ`) comme couche de
  mesure, à la place de Tealium.
- **Hébergement AWS**, région Canada (Centre) `ca-central-1`, domaine `pocbdc.info`.

Cibles du cahier (section 2.3) :

| Cible | Valeur |
|---|---|
| Délai demande → page publiée FR + EN | moins de 2 h |
| Changements faits sans développeur | plus de 90 % |
| Pages vertes aux Core Web Vitals | 100 % (LCP ≤ 2,5 s, INP ≤ 200 ms, CLS ≤ 0,1) |
| Infrastructure AWS du PoC | environ 15 $ US/mois, hors usage de Claude |

## 2. Architecture cible

Le contenu vit dans GitHub. Ti-Joe (Claude) modifie le contenu à partir de demandes en
langage naturel; chaque changement passe par une PR approuvée par la bonne personne, puis
GitHub Actions construit le site statique, passe les contrôles qualité et le publie sur S3
derrière CloudFront. La personnalisation et les tests A/B se décident à la périphérie du
CDN, sans JavaScript côté navigateur.

```mermaid
flowchart LR
  subgraph MKT["Équipe marketing et BCM"]
    U["Demande en langage naturel<br/>(Espace Ti-Joe, app Claude ou GitHub @ti-joe)"]
    ED["Rédaction dans le wiki<br/>(Notion)"]
    AP["Approbation<br/>(revue de la PR, CODEOWNERS)"]
  end
  subgraph AI["Ti-Joe Connaissant (Claude)"]
    C["Claude + compétences<br/>(.claude/skills)"]
    MCP["Connecteurs MCP<br/>GitHub · GA4 · HubSpot · Notion"]
  end
  subgraph GH["GitHub (source unique de vérité)"]
    R["Dépôt versionné<br/>Markdown FR/EN · centres · gabarits"]
    CI["GitHub Actions<br/>build Astro · contrôles qualité · déploiement"]
  end
  subgraph AWS["AWS ca-central-1 + CloudFront"]
    S3["S3 : site statique"]
    CF["CloudFront + WAF<br/>Fonction : mot de passe, personnalisation, A/B"]
    API["API Gateway + Lambda<br/>formulaires"]
    DB[("DynamoDB<br/>soumissions")]
    SES["SES<br/>courriel de remerciement"]
    COG["Cognito<br/>comptes Espace Ti-Joe"]
  end
  V["Visiteur"]
  GA["GA4 via GTM<br/>+ Clarity"]
  HS["HubSpot gratuit<br/>CRM + automatisation"]

  U --> C
  ED -->|"pages Approuvé"| C
  C <--> MCP
  C -->|"branche + PR"| R
  R --> AP --> CI
  CI -->|"publication"| S3
  S3 --> CF --> V
  V -->|"formulaire"| API --> DB
  API --> SES
  API -.->|"étape 4"| HS
  V -.->|"après consentement"| GA
  GA -.->|"rapports"| MCP
  U -.-> COG
```

### Principes

- **Une seule source de vérité** : le dépôt Git. Chaque changement est un commit traçable
  (qui, quoi, quand, pourquoi) avec retour en arrière en un clic.
- **Pages HTML statiques**, aucun JavaScript par défaut (le seul script est le bandeau de
  consentement), polices système, images optimisées au build.
- **Claude ne publie jamais seul** : il prépare, un humain approuve.
- **Tout est remplaçable** : le modèle d'IA, le CRM ou le CDN peuvent changer sans refonte.

### Parcours d'une demande

Demande → Ti-Joe + compétence → PR + aperçu → contrôles automatiques → approbation →
publication CDN.

## 3. Ce qu'on réplique de bdc.ca

Portée (section 3 du cahier) : la section « À propos » en français et en anglais, plus 3 à
5 centres d'affaires pilotes. Les autres sections du menu renvoient vers bdc.ca.

| Module | Composant | État |
|---|---|---|
| En-tête sur 2 lignes comme bdc.ca : ligne du haut (liens utiles, langue), logo, menu principal, Rechercher, Espace client | `EnTete.astro` | fait ([ADR 0028](adr/0028-menu-sur-2-lignes.md)) |
| Fil d'Ariane | `FilAriane.astro` | fait |
| Bannière héros | `modules/Heros.astro` | fait |
| Liens « En apprendre plus » | `modules/LiensRapides.astro` | fait |
| Grille de cartes | `modules/Cartes.astro` | fait |
| Bande mission (raison d'être) | `modules/Mission.astro` | fait |
| Compteurs d'impact sourcés et datés | `modules/Impact.astro` | fait |
| Bloc certification (APRA, B Corp) | `modules/Certification.astro` | fait |
| Tuiles « Découvrez également » | `modules/Cartes.astro` (variante tuiles) | fait |
| Formulaire infolettre | `modules/Infolettre.astro` | fait (relayé à HubSpot) |
| Formulaire de campagne (champs au choix; campagne, langue et centre envoyés à HubSpot) | `modules/Formulaire.astro` | fait ([HubSpot](runbooks/configurer-hubspot.md)) |
| Prise de rendez-vous avec un directeur de comptes (lien HubSpot Meetings, repli vers le formulaire) | `modules/RendezVous.astro` | fait ([ADR 0024](adr/0024-prise-de-rendez-vous.md)) |
| Page produit (gabarit `produit`) : options comparées, étapes, liste, admissibilité, témoignage, FAQ, nous joindre, notes | `modules/Options.astro`, `Etapes`, `Liste`, `Admissibilite`, `Temoignage`, `Faq`, `Contact`, `Notes` | fait ([ADR 0025](adr/0025-gabarit-page-produit.md)) |
| Image avec légende (Médiathèque, point focal) | `modules/Image.astro` | fait |
| Bloc régional (centre, BCM, téléphone) | `modules/Regional.astro` | fait |
| Bandeau d'alerte (annonce importante, en haut de page) | `modules/Alerte.astro` | fait |
| Bandeau de consentement | `scripts/consentement.ts` | fait |
| Menu principal à méga-menus en colonnes (clavier, souris, panneau « Menu » sur mobile) | `EnTete.astro` + `data/menu.json` | fait ([ADR 0022](adr/0022-menu-et-sous-menus.md), [ADR 0028](adr/0028-menu-sur-2-lignes.md)) |
| Sélecteur de centre | `modules/Regional.astro` (version nationale) | fait |

Le site réplique la marque et le contenu de BDC : il est donc **privé** (mot de passe
partagé au CDN, `noindex`, URL canoniques vers bdc.ca). L'apparence repose sur nos
propres jetons de design (`site/src/styles/jetons.css`, voir l'[ADR 0016](adr/0016-jetons-de-design.md)),
avec la police du système.

## 4. Substituts aux outils DXP

| Capacité (outil actuel) | Retenu | ADR |
|---|---|---|
| CMS et génération (Optimizely CMS) | Astro + Markdown dans GitHub | [0001](adr/0001-site-statique-astro.md) |
| Wiki de rédaction | Notion (pages « Approuvé » → PR; pages publiées ailleurs recopiées dans Notion à la fusion) | [0003](adr/0003-wiki-notion.md), [0021](adr/0021-recopie-notion.md) |
| Personnalisation (Salesforce, Optimizely) | CloudFront Functions + KeyValueStore | [0014](adr/0014-personnalisation-cdn.md) |
| Parcours de lecture des ressources (Evergage) | Règles au build + historique local après consentement Intérêts | [0026](adr/0026-parcours-lecture-ressources.md) |
| Tests A/B (Optimizely Web) | GrowthBook (gratuit) + affectation au CDN | [0004](adr/0004-tests-ab-growthbook.md) |
| Gestion des balises (Tealium) | Google Tag Manager + GA4 | [0006](adr/0006-mesure-ga4-gtm-clarity.md) |
| Consentement (Loi 25) | CookieConsent v3 + Consent Mode v2 | [0005](adr/0005-consentement-cookieconsent.md) |
| Cartes de chaleur | Microsoft Clarity (via GTM, après consentement) | [0006](adr/0006-mesure-ga4-gtm-clarity.md) |
| CRM et automatisation (Salesforce, Eloqua) | HubSpot gratuit | [0007](adr/0007-crm-hubspot.md) |
| Courriel de remerciement | Amazon SES | [0008](adr/0008-courriel-ses-sondages-formbricks.md) |
| Sondages (Qualtrics) | Formbricks (gratuit, après consentement) | [0008](adr/0008-courriel-ses-sondages-formbricks.md) |
| Autodiagnostics (Alchemer) | À choisir : Formbricks (logique, variables) ou module natif relié à HubSpot | à venir ([en attente](acces-en-attente.md)) |
| DAM (Digizuite) | Médiathèque du site : fiches YAML validées, AVIF/WebP automatiques, point focal; recopiée dans la base Notion « Médiathèque » pour choisir une image à même Notion | [0009](adr/0009-recherche-et-medias.md), [0020](adr/0020-mediatheque.md) |
| Clavardage (Genesys aujourd'hui) | Assistant du site : Claude répond avec le contenu publié; un conseiller prend le relais par le clavardage gratuit de HubSpot, de 8 h à 16 h à l'heure de la région du visiteur | [0019](adr/0019-assistant-du-site.md), [0034](adr/0034-conseiller-humain-clavardage.md) |
| Recherche | Pagefind (index statique) | [0009](adr/0009-recherche-et-medias.md) |
| Suivi des appels | Événements GA4 sur clic-pour-appeler | [0010](adr/0010-suivi-appels-ga4.md) |
| Contrôles qualité (Siteimprove, etc.) | axe-core, Lighthouse CI, lychee, contrôles de contenu | [runbook](runbooks/controles-qualite.md) |
| Diffusion LinkedIn | Ti-Joe rédige, publication manuelle | compétence `contenu-social` |

## 5. Ti-Joe Connaissant

L'agent s'appelle **Ti-Joe Connaissant** : c'est Claude, configuré par `CLAUDE.md` (mission,
ton, règles) et par 13 compétences dans `.claude/skills/` :

| Compétence | Exemple de demande | Contrôle humain |
|---|---|---|
| `publier-page` | « Publie la mise à jour de l'étude sur la défense » | Approbation de la PR |
| `gerer-centre` | « Ajoute le centre de Rimouski avec sa BCM » | Validation par la BCM |
| `ponderation` | « Mets la défense en avant partout pendant deux semaines » | Confirmation |
| `etiqueter-relier` | « Relie cet article aux régions manufacturières » | Revue des suggestions |
| `adapter-region` | « Adapte cet article pour l'Abitibi » | Approbation |
| `verifier-conformite` | Automatique sur chaque PR | Blocage si non conforme |
| `gerer-images` | « Trouve une image d'usine pour Drummondville » | Aucun |
| `creer-formulaire` | « Crée un formulaire de demande pour le programme défense » | Approbation |
| `migrer-page` | « Migre la page Gouvernance d'entreprise » | Comparaison avant/après |
| `planifier` | « Publie cette page demain à 14 h » | Approbation préalable |
| `test-ab` | « Teste deux accroches sur la page de Laval » | Décision sur le gagnant |
| `rapport-performance` | « Quels centres convertissent le mieux ce mois-ci ? » | Aucun |
| `contenu-social` | « Prépare une publication LinkedIn pour la BCM de Laval » | Publication manuelle |

**Où travaille Ti-Joe** : dans un projet Claude « Ti-Joe Connaissant », dans GitHub (mention
`@ti-joe` dans un ticket ou une PR, workflow `.github/workflows/ti-joe.yml`) et, pour les
invités de la démo, dans l'**Espace Ti-Joe** (`/ti-joe` sur le site protégé, comptes
personnels Cognito, aperçu de chaque PR à `pr-<numéro>.apercu.pocbdc.info`, bouton
« Approuver et publier » réservé aux approbateurs). Voir [ADR 0012](adr/0012-agent-ti-joe.md)
et le [runbook](runbooks/configurer-espace-ti-joe.md).

**Garde-fous** : CODEOWNERS (une BCM n'approuve que son centre), journal complet (chaque
action est un commit), bouton d'arrêt (variable `PUBLICATION_ACTIVE`), aucun chiffre
inventé (schéma de contenu), le contenu ne peut pas donner d'ordres à l'agent.

## 6. Personnalisation à la périphérie

Pour chaque page qui contient le module `regional`, le build produit une version nationale
et une version par centre (`/variantes/<centre>/…`). La fonction CloudFront « entrée »
(`infra/terraform/fonctions/entree.js`) choisit la version à servir :

| Priorité | Signal | Implantation |
|---|---|---|
| 1 | Choix explicite du visiteur | Témoin `bdc_centre` (fonctionnel, sans consentement) |
| 2 | Témoin d'intérêts | Témoin `bdc_interets`, posé seulement après consentement (à venir) |
| 3 | Adresse IP | En-têtes de géolocalisation CloudFront : ville (`ville:<pays>-<région>:<ville>`), puis province (`geo:<pays>-<région>`) dans KeyValueStore |
| 4 | Version nationale | Repli par défaut |

Centres pilotes (décembre 2026) : Burnaby (`geo:CA-BC`), Kitchener-Waterloo, Mississauga et
Vaughan (villes de l'Ontario), Montréal (`geo:CA-QC`, ajouté pour tester la géolocalisation), Québec (villes de la région de Québec, qui priment sur `geo:CA-QC`), Medicine Hat (`geo:CA-AB`). Les fiches `site/src/data/centres/*.json` sont la seule source :
Terraform en tire le KeyValueStore. Le témoin `bdc_centre=national` force la version nationale.

Le même mécanisme fait l'affectation A/B, sans scintillement, après la personnalisation
régionale : un visiteur affecté à B reçoit `/ab/<test>/…` (témoin collant `bdc_ab_<test>`;
guide [tests A/B](runbooks/tests-ab.md), [ADR 0004](adr/0004-tests-ab-growthbook.md)). Voir [ADR 0014](adr/0014-personnalisation-cdn.md)
et [ADR 0015](adr/0015-centres-pilotes-geolocalisation-ville.md).

## 7. Hébergement AWS

Tout est décrit en Terraform dans `infra/terraform/` et s'applique depuis le workflow GitHub
« Infrastructure » avec un rôle IAM obtenu par OIDC (voir le
[runbook](runbooks/deployer-infrastructure.md)). **Rien n'est encore appliqué** : en attente
de l'accès AWS et du DNS.

| Composant | Service | Fichier | Coût estimé (US$/mois) |
|---|---|---|---|
| Site statique | S3 privé, versionné, accès par OAC | `stockage.tf` | 1 |
| CDN, mot de passe, personnalisation | CloudFront + Function + KeyValueStore | `cdn.tf` | 0 (palier gratuit) |
| Pare-feu | WAF (règles AWS communes, limite de débit) | `waf.tf` | 8 à 10 |
| DNS et certificat | Route 53 + ACM | `dns.tf` | 1 |
| Formulaires | API Gateway HTTP + Lambda Node 22 arm64 + DynamoDB | `formulaires.tf` | ≈ 0 |
| Courriels | SES (DKIM, SPF, DMARC) | `formulaires.tf` | < 1 |
| Espace Ti-Joe | Cognito + Lambda + DynamoDB (journal et quotas) + paramètre SSM | `espace-ti-joe.tf` | ≈ 0 |
| Aperçus des PR | S3 + CloudFront (`*.apercu.pocbdc.info`) + rôle OIDC des PR | `apercu.tf` | ≈ 0 |
| Publication | Rôle IAM par OIDC GitHub (aucune clé stockée) | `github.tf` | 0 |
| Surveillance et budget | Budgets (alerte 80 % / 100 %), CloudWatch, SNS | `surveillance.tf` | ≈ 1 |
| **Total** | | | **≈ 15** |

## 8. Google Tag Manager et Analytics

Le composant `site/src/components/Gtm.astro` insère, le plus haut possible dans `<head>`,
le mode de consentement Google (tout refusé par défaut) puis le chargeur GTM standard, et
le `<noscript>` juste après `<body>`. GA4 (`G-FWBFQN35ZS`) et Clarity se configurent **dans
le conteneur GTM**, pas dans la page. Événements envoyés dans le `dataLayer` :

| Événement | Quand |
|---|---|
| `consentement_maj` | Choix ou modification du consentement |
| `clic_appel` (paramètre `centre`) | Clic sur un lien `tel:` |
| à venir : `formulaire_soumis`, `centre_choisi`, `variante_ab` | Étapes 3 et 4 |

## 9. Plan de réalisation

| Étape | Contenu | État |
|---|---|---|
| 0. Validation | Architecture, outils, accès | fait (2 déc. 2026) |
| 1. Fondations | Dépôt, Astro, gabarits, Terraform, CI/CD, compétences, docs | en cours |
| 2. Migration À propos | Pages FR/EN migrées par `migrer-page`, temps mesuré | à faire |
| 3. Centres pilotes | 3 à 5 centres, BCM, personnalisation au CDN | en cours : 7 centres (Burnaby, Kitchener-Waterloo, Mississauga, Vaughan, Medicine Hat, Montréal et Québec pour tester la géolocalisation au Québec) |
| 4. Conversion et mesure | Formulaires, HubSpot, courriel, GA4, Clarity, A/B | en cours : formulaires, relais HubSpot et SES branchés |
| 5. Exercice chronométré | Annonce gouvernementale (projet de fusion BDC-EDC), < 2 h | fait : 7 minutes du go à la mise en ligne (2 décembre 2026, PR #19) |
| 6. Dossier d'affaires | Mesures, coûts réels de l'IA, TCO 5 ans | à faire |

## 10. Informations en attente

Voir [acces-en-attente.md](acces-en-attente.md).
