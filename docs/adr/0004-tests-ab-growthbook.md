# 0004. Tests A/B : GrowthBook + affectation au CDN

- Statut : Accepté
- Date : 2026-12-02
- Décideur : Martin

## Décision
GrowthBook (offre infonuagique gratuite) définit les tests et calcule les résultats.
L'affectation des visiteurs se fait dans la fonction CloudFront (aucun scintillement,
aucun JavaScript). GrowthBook lit les données GA4 via l'export BigQuery.

## Conséquences
- Il faut activer l'export GA4 → BigQuery (bac à sable gratuit).
- L'offre gratuite limite le nombre d'usagers; Ti-Joe peut aussi produire les rapports.

## Alternatives écartées
Optimizely Web (licence, scintillement), PostHog, analyse GA4 seule.
