# Configurer Google Tag Manager (conteneur GTM-NJNQQWKJ)

Le site charge déjà GTM avec le mode de consentement (tout refusé par défaut). Dans GTM :

1. **Paramètres du conteneur** > activer « Présentation du consentement ».
2. **Déclencheur `consentement_maj`** : « Événement personnalisé » (Custom Event) nommé
   `consentement_maj`. Le bandeau de consentement pousse cet événement après chaque choix
   et à chaque page quand un choix existe déjà. **Ne pas utiliser « All Pages »** : au
   chargement, le consentement est encore refusé et GTM ne relance pas une balise bloquée.
   **Balise Google** : ID `G-FWBFQN35ZS`, déclencheur `consentement_maj`.
   Consentement requis : `analytics_storage`.
3. **Microsoft Clarity** : projet `zmt6hxzw6v` (clarity.microsoft.com). Balise du modèle
   « Microsoft Clarity » (galerie de modèles de la communauté), déclencheur `consentement_maj`,
   consentement requis `analytics_storage`.
4. **Événement clic d'appel** : déclencheur « Événement personnalisé » `clic_appel`;
   balise « Événement GA4 » nommée `clic_appel` avec le paramètre `centre`
   (variable de couche de données `centre`).
5. **Tests A/B et formulaires** : balises `experiment_viewed` et `formulaire_envoye`, voir
   [Tests A/B avec GrowthBook](tests-ab.md#4-gtm-conteneur-gtm-njnqqwkj).
6. **Prévisualiser** avec Tag Assistant, accepter les témoins, vérifier que GA4 reçoit
   `page_view` puis seulement après le consentement.
7. **Publier** le conteneur.

Avec un accès éditeur, Ti-Joe peut préparer ces réglages; sinon suivez ces étapes.
