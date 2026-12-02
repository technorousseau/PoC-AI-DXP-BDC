# Configurer Google Tag Manager (conteneur GTM-NG46VVKJ)

Le site charge déjà GTM avec le mode de consentement (tout refusé par défaut). Dans GTM :

1. **Paramètres du conteneur** > activer « Présentation du consentement ».
2. **Balise Google** : ID `G-FWBFQN35ZS`, déclencheur « Initialization - All Pages ».
   Consentement requis : `analytics_storage`.
3. **Microsoft Clarity** : projet `zmt6hxzw6v` (clarity.microsoft.com). Balise du modèle
   « Microsoft Clarity » (galerie de modèles de la communauté), déclencheur « All Pages »,
   consentement requis `analytics_storage`.
4. **Événement clic d'appel** : déclencheur « Événement personnalisé » `clic_appel`;
   balise « Événement GA4 » nommée `clic_appel` avec le paramètre `centre`
   (variable de couche de données `centre`).
5. **Prévisualiser** avec Tag Assistant, accepter les témoins, vérifier que GA4 reçoit
   `page_view` puis seulement après le consentement.
6. **Publier** le conteneur.

Avec un accès éditeur, Ti-Joe peut préparer ces réglages; sinon suivez ces étapes.
