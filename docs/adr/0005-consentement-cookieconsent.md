# 0005. Consentement Loi 25 : CookieConsent v3 + Google Consent Mode v2

- Statut : Accepté
- Date : 2026-12-02
- Décideur : Martin (Klaro écarté)

## Décision
Bibliothèque libre `vanilla-cookieconsent` v3 (orestbida), catégories « nécessaire »,
« analytique » et « intérêts ». Le mode de consentement Google est posé à « denied » avant
le chargement de GTM, puis mis à jour selon le choix. Boutons « Tout accepter » et « Tout
refuser » de même poids. Le témoin `bdc_interets` n'est posé qu'avec le consentement
« intérêts » et il est effacé si ce consentement est retiré.

## Conséquences
- Seul script client du site (≈ 25 Ko). Rien n'est mesuré sans choix explicite.
- La bibliothèque ne s'affiche pas aux robots (les tests forcent son affichage).

## Alternatives écartées
Klaro (refusé par Martin), Axeptio (payant).
