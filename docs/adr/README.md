# Décisions d'architecture (ADR)

Une décision par fichier : contexte, décision, conséquences, alternatives écartées.
Quand une décision change, on ne réécrit pas l'ADR : on en ajoute un nouveau qui la
remplace et on met le statut de l'ancien à « Remplacé par NNNN ».

| N° | Décision | Statut |
|---|---|---|
| [0001](0001-site-statique-astro.md) | Site statique Astro, contenu Markdown dans GitHub | Accepté |
| [0002](0002-hebergement-aws-terraform.md) | AWS ca-central-1 sans serveur, tout en Terraform | Accepté |
| [0003](0003-wiki-notion.md) | Wiki de rédaction : Notion | Accepté |
| [0004](0004-tests-ab-growthbook.md) | Tests A/B : GrowthBook + affectation au CDN | Accepté |
| [0005](0005-consentement-cookieconsent.md) | Consentement Loi 25 : CookieConsent v3 + Consent Mode v2 | Accepté |
| [0006](0006-mesure-ga4-gtm-clarity.md) | Mesure : GA4 via GTM, cartes de chaleur Clarity | Accepté |
| [0007](0007-crm-hubspot.md) | CRM et automatisation : HubSpot gratuit | Accepté |
| [0008](0008-courriel-ses-sondages-formbricks.md) | Courriel SES, sondages Formbricks | Accepté |
| [0009](0009-recherche-et-medias.md) | Recherche Pagefind, médiathèque légère dans Git | Accepté |
| [0010](0010-suivi-appels-ga4.md) | Suivi des appels : clics GA4 | Accepté |
| [0011](0011-acces-protege.md) | Site protégé par mot de passe au CDN + noindex | Remplacé en partie par 0033 |
| [0012](0012-agent-ti-joe.md) | Agent Ti-Joe Connaissant (Claude) et Espace Ti-Joe | Accepté |
| [0013](0013-controle-couts-claude.md) | Contrôle des coûts de Claude | Accepté |
| [0014](0014-personnalisation-cdn.md) | Personnalisation au CDN | Accepté |
| [0015](0015-centres-pilotes-geolocalisation-ville.md) | Centres pilotes et géolocalisation par ville | Accepté |
| [0016](0016-jetons-de-design.md) | Jetons de design du PoC | Remplacé en partie par 0029 |
| [0017](0017-normes-contenu.md) | Normes de contenu BDC.ca appliquées au build | Accepté |
| [0018](0018-niveau-accessibilite.md) | Niveau d'accessibilité visé : WCAG 2.1 AA | Accepté |
| [0019](0019-assistant-du-site.md) | Assistant du site (chatbot) propulsé par Claude | Accepté |
| [0020](0020-mediatheque.md) | Médiathèque du site : DAM léger avec point focal | Accepté |
| [0021](0021-recopie-notion.md) | Recopie automatique dans Notion des pages publiées hors Notion | Accepté |
| [0022](0022-menu-et-sous-menus.md) | Menu du haut et sous-menus | Remplacé en partie par 0028 |
| [0023](0023-section-ressources.md) | Section Ressources (articles, guides, modèles, outils, webinaires) | Accepté |
| [0024](0024-prise-de-rendez-vous.md) | Prise de rendez-vous avec un directeur de comptes (HubSpot Meetings) | Accepté |
| [0025](0025-gabarit-page-produit.md) | Gabarit « page produit » (pages de financement) | Accepté |
| [0026](0026-parcours-lecture-ressources.md) | Parcours de lecture des ressources (étapes A, B, C) | Accepté |
| [0027](0027-seo-geo-sante-du-site.md) | SEO, GEO et tableau de bord « Santé du site » | Accepté |
| [0028](0028-menu-sur-2-lignes.md) | Menu du haut sur 2 lignes, avec méga-menus, comme bdc.ca | Remplacé en partie par 0029 |
| [0029](0029-kit-leaf.md) | Kit LEAF de BDC dans un dépôt privé : police Circular, logo et icônes | Accepté |
| [0030](0030-heros-leaf.md) | Héros selon l'anatomie LEAF de BDC | Accepté |
| [0031](0031-accordeon-leaf.md) | Accordéon des questions fréquentes selon la fiche LEAF de BDC | Accepté |
| [0032](0032-pied-de-page-et-fiches-leaf.md) | Pied de page de bdc.ca et fiches LEAF des cartes, alertes, notifications et témoignages | Accepté |
| [0033](0033-page-de-connexion.md) | Page de connexion et lien d'accès au lieu de la fenêtre de mot de passe | Accepté |
| [0034](0034-conseiller-humain-clavardage.md) | Conseiller humain dans le clavardage, selon les heures d'ouverture de la région | Accepté |
