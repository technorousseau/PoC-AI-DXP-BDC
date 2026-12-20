# 0034. Conseiller humain dans le clavardage, selon les heures d'ouverture de la région

- Statut : Accepté
- Date : 2026-12-19
- Décideur : Martin (« ajouter dans le chat la possibilité d'avoir [un clavardage] géré par un
  humain, selon les heures d'ouverture en fonction de la région de mon adresse IP (8 h à 16 h) »,
  19 décembre 2026)

## Contexte
L'assistant du site ([ADR 0019](0019-assistant-du-site.md)) répond avec le contenu publié,
mais ne remplace pas un conseiller. Le clavardage actuel de BDC (Genesys) permet de passer à une
personne. Le 3 décembre, le bouton « Parler à un conseiller » (HubSpot gratuit) avait été jugé
« facile à ajouter » et mis de côté; Martin le demande maintenant, avec des heures d'ouverture
qui dépendent de la région du visiteur.

## Décision
- **Une seule bulle.** Le panneau « Une question? » garde l'assistant IA et ajoute, en haut, un
  bandeau sur la disponibilité des conseillers.
- **Heures d'ouverture par région** : du lundi au vendredi, de 8 h à 16 h, **à l'heure locale
  de la province du visiteur**. La province vient de son adresse IP : CloudFront ajoute les
  en-têtes `CloudFront-Viewer-Country` et `CloudFront-Viewer-Country-Region` aux requêtes
  `/api/*` (politique gérée `AllViewerExceptHostHeader`). Chaque province a son fuseau
  (Colombie-Britannique : Vancouver, Alberta : Edmonton, Saskatchewan : Regina, etc.). Hors
  Canada ou région inconnue : heure de l'Est. Les jours fériés ne sont pas gérés dans le PoC.
- **API** `GET /api/conseiller` : même fonction Lambda que l'assistant (pas de nouvelle
  ressource à payer), sans appel à Claude ni écriture. Réponse : `ouvert`, `province`, `fuseau`,
  heures et prochaine ouverture en français et en anglais. Aucune adresse IP n'est lue ni gardée.
  Code : `infra/lambda/assistant/conseiller.mjs`, tests `test-conseiller.mjs`.
- **Ouvert** : bouton « Parler à un conseiller ». Le clic charge le **clavardage gratuit de
  HubSpot** (Conversations), intégré dans le panneau (`inlineEmbedSelector`), avec un lien
  « Revenir à l'assistant ». Les conseillers répondent dans la boîte de réception HubSpot (web ou
  application mobile). La province est ajoutée à l'adresse de la page (`region_conseiller=CA-AB`),
  visible dans la conversation HubSpot, pour la confier au bon centre.
- **Fermé** : le bandeau affiche les heures de la région et la prochaine ouverture (« demain à
  8 h », « lundi à 8 h »); l'assistant IA reste disponible.
- **Vie privée (Loi 25)** : le code HubSpot n'est chargé qu'au clic sur le bouton. Sans
  consentement « Mesure d'audience », le suivi HubSpot est désactivé (`doNotTrack`); les témoins
  `__hs*` et `hubspotutk` sont effacés si ce consentement est retiré. Le clavardage pose ses
  propres témoins fonctionnels (`messagesUtk`) pour garder la conversation : à valider par la
  vie privée. Pièces jointes désactivées.
- **Démonstration** : `?region=CA-AB` simule une province, `?conseiller=ouvert` ou
  `?conseiller=ferme` force l'état, pour montrer le parcours à toute heure.
- **Mesure** : événement `conseiller_ouverture` (langue, province) dans la couche de données.

## Conséquences
- Mise en service : fusionner la PR, lancer le workflow « Infrastructure » (nouvelle route
  `GET /api/conseiller`), puis activer le clavardage dans HubSpot
  ([étapes](../runbooks/configurer-hubspot.md#clavardage-avec-un-conseiller)).
  Tant que HubSpot n'est pas activé, le bouton affiche après 12 s « pas disponible pour le
  moment » avec le numéro 1-888-463-6232.
- Le forfait gratuit de HubSpot permet le clavardage en direct et la boîte de réception
  partagée. Le routage automatique vers un centre précis, les files d'attente et les rapports de
  centre de contacts (Genesys) demandent un forfait payant ou restent manuels dans le PoC.
- La conversation avec l'assistant IA n'est pas transmise au conseiller : le visiteur repose sa
  question. À évaluer si le PoC devient un projet.
