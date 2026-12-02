---
name: creer-formulaire
description: Créer un formulaire (infolettre, demande) relié à l'API de formulaires, au courriel de remerciement et au suivi GA4. À utiliser pour « crée un formulaire de demande pour le programme défense ».
---

# Créer un formulaire

1. Les formulaires envoient vers `/api/formulaires/<type>` (Lambda `infra/lambda/formulaires`).
   Un nouveau type doit être ajouté à la liste `TYPES` de la Lambda dans la même PR.
2. Champs minimaux, étiquettes visibles, messages d'erreur clairs dans les deux langues.
   Ne demande que les données nécessaires (Loi 25) et indique comment retirer son consentement.
3. Ajoute les champs cachés `langue`, `page` et `centre` pour l'attribution.
4. Décris dans la PR l'événement GA4 attendu (configuré dans GTM).
