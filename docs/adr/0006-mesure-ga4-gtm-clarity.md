# 0006. Mesure : GA4 via GTM, cartes de chaleur Clarity

- Statut : Accepté
- Date : 2026-12-02
- Décideur : Martin

## Décision
Conteneur GTM `GTM-NJNQQWKJ` (compte Google pocbdc, créé le 2 décembre 2026 en remplacement de `GTM-NG46VVKJ`, introuvable dans ce compte) avec l'extrait standard. La balise GA4
`G-FWBFQN35ZS` et Microsoft Clarity sont configurées dans GTM et ne se déclenchent qu'après
consentement analytique. L'extrait reçu au départ mélangeait `gtm.js` et `gtag()`; on
utilise l'extrait GTM standard.

## Conséquences
- Configuration GTM à faire par Martin ou avec un accès éditeur (en attente).
- Les événements du site passent par le `dataLayer` (voir architecture, section 8).
