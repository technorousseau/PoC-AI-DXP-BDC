# Tests A/B avec GrowthBook

Décision : [ADR 0004](../adr/0004-tests-ab-growthbook.md). La variante est choisie au CDN
(sans scintillement); GrowthBook calcule le résultat à partir des données GA4 dans BigQuery.

## Mise en place (une seule fois)

État au 3 décembre 2026 : test `vaughan-accroche` actif au CDN, liaison BigQuery (projet
`pocbdc-ab`), balises GTM, compte de service et connexion GrowthBook faits. Reste, après le
premier export (l'ensemble `analytics_<numéro>` apparaît le lendemain de la liaison) : la
requête d'affectation dans GrowthBook, la métrique et l'expérience.

Ordre conseillé : 1, 4 (GTM, pour que les événements entrent tout de suite), puis 2 et 3.

### 1. Export GA4 vers BigQuery (bac à sable gratuit)
1. console.cloud.google.com, avec le compte qui gère GA4 : créer un projet (ex. `pocbdc-ab`).
   Aucune carte de crédit : le projet reste en mode bac à sable.
2. GA4 > Administration > Liens vers les produits > **Liens BigQuery** > Associer :
   choisir le projet, emplacement **Montréal (northamerica-northeast1)**, fréquence
   **Quotidienne** (la diffusion continue demande la facturation). Ne pas cocher « Données
   utilisateur » : GrowthBook lit seulement les événements, et c'est moins de données
   personnelles.
3. Les données arrivent le lendemain dans l'ensemble `analytics_<numéro de propriété>`.
   Bac à sable : tables conservées 60 jours, assez pour le PoC.

### 2. Compte de service en lecture pour GrowthBook
1. Google Cloud > IAM > Comptes de service > Créer `growthbook-lecture`, rôles
   **Lecteur de données BigQuery** et **Utilisateur de tâches BigQuery**.
2. Clés > Ajouter une clé > JSON. Le fichier se télécharge : le téléverser **directement**
   dans GrowthBook (étape 3), jamais dans GitHub ni dans une conversation, puis le supprimer.

### 3. GrowthBook (app.growthbook.io, offre gratuite)
1. Créer le compte. Sources de données > Ajouter > **Google Analytics 4 (BigQuery)** :
   projet, ensemble `analytics_<numéro>`, clé JSON. Si la source a été créée comme
   « BigQuery » générique, ajouter la requête d'affectation « Experiment Assignment » qui lit
   `experiment_viewed` dans `events_*` (identifiant `user_pseudo_id`).
2. GrowthBook reconnaît l'événement `experiment_viewed` (paramètres `experiment_id` et
   `variation_id`) : rien à écrire.
3. Métrique « Formulaire envoyé » : type binomial, événement `formulaire_envoye`
   (filtre facultatif : paramètre `campagne`).

### 4. GTM (conteneur GTM-NJNQQWKJ)
1. Variables de couche de données : `experiment_id`, `variation_id`, `type_formulaire`, `campagne`.
2. Déclencheur « Événement personnalisé » `experiment_viewed` > balise « Événement GA4 »
   nommée `experiment_viewed`, paramètres `experiment_id` et `variation_id`.
3. Déclencheur `formulaire_envoye` > balise « Événement GA4 » `formulaire_envoye`,
   paramètres `type_formulaire` et `campagne`.
4. Consentement requis sur les deux balises : `analytics_storage`. Le site n'envoie ces
   événements qu'après le consentement (ils attendent le choix du visiteur).
5. Prévisualiser (accepter les témoins, ouvrir une page en test), puis publier.
6. Facultatif, pour les lire dans GA4 : Administration > Définitions personnalisées >
   dimensions d'événement `experiment_id`, `variation_id`, `campagne`.

## Requêtes GrowthBook (propriété GA4 566670533)

À coller dans GrowthBook **après le premier export** (quand l'ensemble
`analytics_566670533` apparaît dans BigQuery, projet `pocbdc-ab`).

### 1. Requête d'affectation (Experiment Assignment Query)

GrowthBook > Métriques et données > Sources de données > (ta source BigQuery) >
**Experiment Assignment Queries** > Ajouter. Type d'identifiant : `anonymous_id`.

```sql
SELECT
  user_pseudo_id AS anonymous_id,
  TIMESTAMP_MICROS(event_timestamp) AS timestamp,
  (SELECT value.string_value FROM UNNEST(event_params) WHERE key = 'experiment_id') AS experiment_id,
  (SELECT COALESCE(value.string_value, CAST(value.int_value AS STRING)) FROM UNNEST(event_params) WHERE key = 'variation_id') AS variation_id
FROM `pocbdc-ab.analytics_566670533.events_*`
WHERE event_name = 'experiment_viewed'
  AND _TABLE_SUFFIX BETWEEN '{{date startDateISO "yyyyMMdd"}}' AND '{{date endDateISO "yyyyMMdd"}}'
```

### 2. Métrique « Formulaire envoyé (Vaughan) »

Métriques > Ajouter une métrique > type **Binomial** (oui/non), source BigQuery, SQL :

```sql
SELECT
  user_pseudo_id AS anonymous_id,
  TIMESTAMP_MICROS(event_timestamp) AS timestamp
FROM `pocbdc-ab.analytics_566670533.events_*`
WHERE event_name = 'formulaire_envoye'
  AND (SELECT value.string_value FROM UNNEST(event_params) WHERE key = 'campagne') = 'vaughan-transition-electrique'
  AND _TABLE_SUFFIX BETWEEN '{{date startDateISO "yyyyMMdd"}}' AND '{{date endDateISO "yyyyMMdd"}}'
```

### 3. Expérience

Expériences > **Ajouter** > **Analyser une expérience existante** :
- clé de suivi (tracking key) : `vaughan-accroche`;
- variations : `0` = A (contrôle, « Électrifiez votre entreprise à votre rythme »),
  `1` = B (« Passez à l'électrique sans freiner votre croissance »);
- métrique principale : « Formulaire envoyé (Vaughan) »;
- date de début : 3 décembre 2026.

## Lancer un test

Le plus simple : demander à Ti-Joe (Espace Ti-Joe ou Notion), par exemple « teste deux
accroches sur la page de Vaughan, la métrique est le formulaire ». Ti-Joe (compétence
`test-ab`) écrit dans une PR :
- la fiche `site/src/data/experiences/<test>.json` (hypothèse, métrique, URL FR et EN,
  part de B, `actif: true`);
- la variante B dans l'en-tête des pages FR et EN (`varianteB`, seulement les modules qui
  changent).

Ensuite :
1. Vérifier l'aperçu de la PR : version A à l'URL normale, version B sous
   `/ab/<test>/fr/…` (ou ajouter `?ab=b` une fois en ligne).
2. Fusionner la PR, puis lancer **Infrastructure** (planifier, puis appliquer) : c'est ce
   qui active l'affectation au CDN.
3. Dans GrowthBook : Expériences > **Analyser une expérience existante**, clé de suivi =
   nom du test (ex. `vaughan-accroche`), variations `0` (A, contrôle) et `1` (B), métrique.

## Vérifier en ligne
- `?ab=a` ou `?ab=b` force la variante (et la garde 30 jours dans ce navigateur).
- Témoin `bdc_ab_<test>` = `a` ou `b`. Le supprimer pour être tiré au sort de nouveau.
- Tag Assistant : après « Tout accepter », `experiment_viewed` part vers GA4.

## Arrêter un test
1. PR : `actif: false` dans la fiche, puis Infrastructure (appliquer). Tout le monde voit A.
2. Si B gagne, une PR suivante recopie les modules B dans la page et retire `varianteB`.
   La décision du gagnant revient à une personne.

## Limites dans le PoC
- Le site est protégé par mot de passe : trop peu de visiteurs pour un résultat significatif.
  Le PoC démontre la chaîne complète (variante, affectation, mesure, analyse).
- Seuls les visiteurs qui acceptent la mesure d'audience comptent dans les résultats.
- Un seul test à la fois par page.
