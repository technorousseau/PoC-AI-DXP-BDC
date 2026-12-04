---
name: test-ab
description: Préparer un test A/B (deux variantes d'un module), l'activer au CDN et rapporter le résultat. À utiliser pour « teste deux accroches sur la page de Laval ».
---

# Test A/B

Référence : `docs/adr/0004-tests-ab-growthbook.md` et `docs/runbooks/tests-ab.md`.

1. Définis l'hypothèse, la métrique principale (ex. `formulaire_envoye` pour une campagne)
   et la durée. S'il manque l'un des trois, demande-le.
2. Crée la fiche `site/src/data/experiences/<test>.json` (nom court en minuscules et tirets) :
   `titre`, `hypothese`, `metrique`, `pages` (URL publiques FR **et** EN, avec la barre
   oblique finale), `partB` (50 par défaut), `actif: true`, `debut`.
3. Dans l'en-tête de chaque page testée (FR et EN), ajoute `varianteB` :
   `experience: <test>` et `modules:` avec **seulement** les modules qui changent (chacun
   remplace le premier module du même type). Ne change qu'une chose à la fois. Aucun
   chiffre inventé dans la variante.
4. Un seul test par page. Vérifie le build : il échoue si la fiche ne liste pas la page.
5. Dans la PR : lien d'aperçu de A (URL normale) et de B (`/ab/<test>/fr/…`), hypothèse,
   métrique, et rappel qu'**Infrastructure** (planifier, appliquer) doit être lancée après la
   fusion pour activer l'affectation. Signale les textes B à faire valider.
6. Pour arrêter : `actif: false` d'abord (garde `varianteB`), puis, dans une autre PR,
   recopie les modules gagnants si une personne l'a décidé et retire `varianteB`.
7. Résultats : GrowthBook (expérience analysée avec la clé de suivi = nom du test) ou GA4.
   Avec peu de visiteurs, dis-le : pas de conclusion sans signification statistique.
