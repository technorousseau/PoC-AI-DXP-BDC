---
name: adapter-region
description: Créer la variante régionale d'une page pour un centre pilote, en gardant la version nationale comme repli. À utiliser pour « adapte cet article pour l'Abitibi ».
---

# Adapter une page à une région

1. Vérifie que le centre existe dans `site/src/data/centres/` (sinon, compétence gerer-centre).
2. Ajoute le module `regional` à la page si absent : le build génère alors une variante
   par centre sous `/variantes/<centre>/…`, servie par la fonction CloudFront.
3. Pour un texte propre à la région, rédige-le dans les deux langues et décris-le dans la
   PR; la version nationale reste le repli par défaut.
4. Demande l'approbation de la BCM du centre.
