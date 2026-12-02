# 0010. Suivi des appels par centre : clics GA4

- Statut : Accepté
- Date : 2026-12-02
- Décideur : Martin

## Décision
Chaque lien `tel:` porte `data-centre`; un clic envoie l'événement `clic_appel` avec le
centre dans le `dataLayer`. Gratuit, mais mesure les clics et non les appels réels.

## Alternatives écartées
Twilio (vrais numéros par centre, ≈ 1,15 $ US par numéro par mois plus les minutes) :
possible plus tard si Martin le demande.
