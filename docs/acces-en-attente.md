# Accès et informations en attente

Mis à jour le 3 décembre 2026 (soir).

| Besoin | Pour quoi | Qui | État |
|---|---|---|---|
| Accès en écriture au dépôt GitHub | PR de Ti-Joe | Martin | reçu |
| Compte AWS : rôle IAM pour Terraform, budget autorisé | Créer l'infrastructure | Martin / TI | reçu; infrastructure créée le 2 décembre 2026 (54 ressources) |
| Domaine `pocbdc.info` : accès au registraire | Déléguer le DNS vers Route 53 (registraire : GoDaddy) | Martin | fait le 2 décembre 2026 |
| Accès éditeur au conteneur GTM `GTM-NJNQQWKJ` (ou étapes clic par clic) | Balises GA4, Clarity, événements | Martin | en cours (étapes clic par clic) |
| Export GA4 → BigQuery (bac à sable) et compte de service en lecture | Résultats A/B dans GrowthBook | Martin | liaison faite le 3 décembre 2026 (projet `pocbdc-ab`, Montréal, export quotidien des événements seulement); compte de service `growthbook-lecture` créé (BigQuery User + Data Viewer) ([étapes](runbooks/tests-ab.md)) |
| Compte GrowthBook (gratuit) relié à BigQuery | Analyse des tests A/B | Martin | connecté le 3 décembre 2026 (source BigQuery générique); reste la requête d'affectation et l'expérience, après le premier export |
| Balises GTM `experiment_viewed` et `formulaire_envoye` | Mesure des tests A/B | Martin | publiées le 3 décembre 2026 |
| Balise GTM des événements `ressource_*` (1 déclencheur, 1 balise) | Mesure de la section Ressources dans GA4 ([étapes](runbooks/ressources.md#mesure-dans-ga4-à-faire-une-fois-dans-gtm)) | Martin | à faire |
| Sondage Formbricks relié à l'action `ressource-avis-non` | Savoir ce qui manquait quand une ressource n'a pas aidé | Martin | facultatif |
| Espace Notion + connecteur Notion dans Claude | Rédaction dans le wiki | Martin | fait (2026-12-02) |
| Intégration interne Notion « Ti-Joe recopie », connectée à la base Contenus, jeton dans le secret GitHub `NOTION_TOKEN` | Recopie automatique dans Notion des pages publiées hors Notion ([étapes](runbooks/configurer-notion.md#recopie-automatique-des-pages-publiées-hors-notion)) | Martin | à faire |
| Clé API Anthropic (crédits prépayés) dans le secret `ANTHROPIC_API_KEY` | Déclencheur `@ti-joe` | Martin | reçu (2 décembre 2026) |
| Choix des 3 à 5 centres pilotes et de leurs BCM | Étape 3 | Réseau des centres | reçu (Martin, 2 décembre 2026) : Burnaby, Kitchener-Waterloo, Mississauga, Vaughan |
| Validation des villes associées à chaque centre et accord des BCM (nom affiché, photo) | Géolocalisation, bloc régional | BCM des centres pilotes | accepté pour le PoC par Martin le 3 décembre 2026 (données recopiées de bdc.ca le 2 décembre, avatars dessinés, aucune photo) |
| Valeur moyenne d'une demande et taux de transformation | Rapport en dollars (étape 4) | Ventes et Finance | non requis pour le PoC (décision de Martin, 3 décembre 2026) : le rapport présente les volumes (demandes, abonnements) sans conversion en dollars |
| Adresse courriel des alertes (budget, erreurs) | Terraform `courriel_alertes` | Martin | reçu (secret `COURRIEL_ALERTES`) |
| Sortie du bac à sable SES | Courriels de remerciement à tous les visiteurs | Martin (console AWS) | accordée le 2 décembre 2026 ([procédure](runbooks/configurer-ses.md)) |
| Projet Microsoft Clarity | Cartes de chaleur et sessions | Martin | reçu (`zmt6hxzw6v`) |
| Formulaire HubSpot « Infolettre PoC » | Relais des inscriptions | Martin | reçu, relais en fonction |
| Jeton GitHub à permissions fines de l'Espace Ti-Joe, collé dans AWS Systems Manager | Espace Ti-Joe : tickets, PR, publication | Martin | fait le 3 décembre 2026 ([procédure](runbooks/configurer-espace-ti-joe.md)) |
| Liste des invités et de leur rôle (publieur ou approbateur) | Comptes Cognito de l'Espace Ti-Joe | Martin | fait le 3 décembre 2026 : 2 invités ajoutés, chacun dans les groupes publieurs et approbateurs, en plus du compte de Martin |
| Compte Formbricks | Sondages sur le site | Martin | reçu le 3 décembre 2026 (essai Pro de 14 jours, puis forfait gratuit) |
| Premier sondage créé dans Formbricks | « Cette page vous a-t-elle été utile? » | Martin | fait le 3 décembre 2026, testé en français et en anglais sur le site ([procédure](runbooks/sondages-formbricks.md)) |
| Variables analytiques des normes BDC.ca (type de section et de page, contexte : sujet, secteur, province) | Classer les pages dans GA4 comme sur BDC.ca ([normes](normes-contenu.md#analytique)) | Équipe analytique | à confirmer |
| Audit manuel d'accessibilité (clavier, NVDA, VoiceOver, zoom 200 %) | Déclarer la conformité WCAG 2.1 AA ([détail](accessibilite.md)) | Martin / équipe accessibilité de BDC | non requis pour le PoC (décision de Martin, 3 décembre 2026) : le PoC s'appuie sur les contrôles automatiques et ne déclare pas la conformité |
| Autodiagnostics (assessments), aujourd'hui dans Alchemer | Remplacer Alchemer : questionnaire avec pointage et résultat personnalisé, réponses dans HubSpot. Pistes : Formbricks (logique et variables) ou module natif du site relié à HubSpot | Martin (fournir 1 autodiagnostic existant comme modèle) | à choisir |
| Clé API Anthropic de l'assistant, collée dans AWS Systems Manager | Assistant du site (chatbot) | Martin | fait le 3 décembre 2026 (espace de travail Anthropic distinct « pocbdc-assistant »), assistant en fonction ([procédure](runbooks/configurer-assistant.md)) |
| Clavardage HubSpot activé (canal Clavardage + flux « Clavardage en direct », application mobile) | Conseiller humain dans le panneau « Une question? », de 8 h à 16 h selon la région ([étapes](runbooks/configurer-hubspot.md#clavardage-avec-un-conseiller)) | Martin | à faire après la fusion de la PR et l'application de l'infrastructure |
