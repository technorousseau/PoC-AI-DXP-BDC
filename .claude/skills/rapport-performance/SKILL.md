---
name: rapport-performance
description: Produire un rapport de performance (GA4, formulaires, coûts) par page ou par centre, en dollars quand la valeur par demande est connue. À utiliser pour « quels centres convertissent le mieux ce mois-ci ? ».
---

# Rapport de performance

1. Sources : GA4 (via le connecteur ou l'export BigQuery), table DynamoDB des soumissions,
   rapports hebdomadaires de coûts de Ti-Joe (tickets « Coûts Ti-Joe »).
2. Indique toujours la période, les filtres et les limites des données (consentement :
   seuls les visiteurs consentants sont mesurés).
3. Valeur en dollars = demandes × valeur moyenne d'une demande (fournie par Ventes et
   Finance). Si cette valeur manque, présente les volumes et dis-le.
