---
name: migrer-page
description: Migrer une page existante de bdc.ca vers le prototype (FR et EN), la convertir au gabarit et documenter la comparaison avant/après et le temps passé. À utiliser pour « migre la page … ».
---

# Migrer une page de bdc.ca

1. **Récupérer les deux versions** (FR et EN) de la page source sur bdc.ca. Note l'URL
   exacte et la date de consultation; elles vont dans `sourceOriginale` et dans les
   `source`/`date` des statistiques.
2. **Inventorier les blocs** de la page (héros, cartes, chiffres, liens, formulaires) et
   associer chacun à un module existant. Une page de produit (financement, service) prend
   le gabarit `produit` et ses modules (ADR 0025, exemple `fr/financement/pret-petite-entreprise.md`). Si un bloc n'a pas d'équivalent, ne bricole pas :
   liste-le dans la PR comme « module manquant » avec une proposition.
3. **Écrire les fichiers** `site/src/content/pages/fr/…` et `…/en/…` (même `cleTraduction`).
   Les liens vers des sections hors portée pointent vers bdc.ca.
4. **Comparer avant/après** dans la PR : tableau bloc par bloc (présent, adapté, manquant).
5. **Mesurer** : indique dans la PR le temps de bout en bout et le coût de la tâche
   (affiché dans le résumé du job « Ti-Joe »). Ces mesures alimentent le dossier d'affaires.
6. Vérifier (`npm run build && npm run test:content`) et ouvrir la PR.
