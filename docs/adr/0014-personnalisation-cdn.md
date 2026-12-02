# 0014. Personnalisation au CDN

- Statut : Accepté
- Date : 2026-12-02
- Décideur : Martin

## Décision
Le build génère une variante par centre pilote pour chaque page qui a le module
`regional` (`/variantes/<centre>/…`). La fonction CloudFront « entrée » réécrit l'URL vers
la bonne variante selon la priorité du cahier : choix explicite (`bdc_centre`) > témoin
d'intérêts (consentement requis, à venir) > géolocalisation CloudFront > national.
Les listes (centres, pages régionales, correspondances géographiques) sont dans
KeyValueStore, modifiables sans redéployer.

## Conséquences
- Aucun JavaScript client, aucun scintillement; chaque variante est mise en cache à part.
- Le nombre de pages générées croît avec le nombre de centres (≈ 5 pilotes : négligeable).
- Testé localement avec une maquette de KeyValueStore (national, géolocalisation, témoin,
  témoin invalide).

## Alternatives écartées
Lambda@Edge (plus lent, plus cher), personnalisation côté navigateur (scintillement, CWV).
