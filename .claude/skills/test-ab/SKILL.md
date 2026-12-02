---
name: test-ab
description: Préparer un test A/B (deux variantes d'un module), l'activer au CDN et rapporter le résultat. À utiliser pour « teste deux accroches sur la page de Laval ».
---

# Test A/B

1. Définis l'hypothèse, la métrique principale (ex. soumissions de formulaire) et la durée.
2. Crée les deux variantes dans le contenu; l'affectation se fait au CDN (sans scintillement)
   et le test est déclaré dans GrowthBook (voir docs/adr/0004-tests-ab-growthbook.md).
3. Après la période, rapporte les résultats (GrowthBook ou GA4) : la décision du gagnant
   revient à un humain.
