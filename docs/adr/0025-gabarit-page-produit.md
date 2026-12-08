# 0025. Gabarit « page produit » (pages de financement)

- Statut : Accepté
- Date : 2026-12-08
- Décideur : Martin (« copie-moi le template de cette page [Prêt aux petites entreprises] et rends-le disponible dans Notion »)

## Contexte
Martin veut reproduire le modèle de la page
[Prêt aux petites entreprises](https://www.bdc.ca/fr/financement/pret-petites-entreprises)
de bdc.ca ([EN](https://www.bdc.ca/en/financing/small-business-loan)) et pouvoir créer des
pages semblables depuis Notion. L'analyse de la page (8 décembre 2026) donne 17 blocs, dans
cet ordre : héros avec bouton et mention, comparaison de 2 formules (points forts, critères,
bouton), calculatrice, explication du calendrier de remboursement, « comment ça
fonctionne », usages du prêt, « pourquoi choisir BDC » (3 cartes), tableau d'admissibilité,
3 étapes de demande, avantages et témoignage, chiffres, FAQ en accordéon, bandeau « nous
joindre » (courriel, téléphone, clavardage), notes de bas de page, avis sur la page,
infolettre. Plusieurs blocs n'avaient pas d'équivalent dans le site.

## Décision
- **Nouveau gabarit `produit`** dans la collection `pages`. Le build exige que la page
  commence par un héros **avec un bouton** (l'appel à l'action principal d'un produit).
  Chemins : `financement/<cle>` (FR) et `financing/<key>` (EN).
- **8 nouveaux modules, réutilisables sur toute page** : `options` (2 ou 3 formules côte à
  côte), `etapes` (numérotées ou non), `liste` (puces en grille), `admissibilite` (vrai
  tableau HTML avec en-têtes), `temoignage`, `faq` (accordéon `details`/`summary`, sans
  JavaScript), `contact` (courriel, téléphone, bouton qui ouvre l'assistant du site, ADR 0019)
  et `notes` (renvois ¹ ² ³). Le héros accepte maintenant `bouton` et `mention`.
- **Blocs existants réutilisés** : `calculatrice-pret`, `cartes`, `impact` (chiffres
  sourcés et datés), `formulaire` (contacts vers HubSpot, `campagne_poc` = clé de la page).
- **Apparence** : uniquement nos jetons `--poc-*` (ADR 0016). On reproduit la **structure**
  de la page, pas son code, ses icônes ni ses noms de composants. Le texte est réécrit,
  jamais copié; les conditions du produit (montants, délais, critères) sont des faits repris
  de la page source indiquée dans `sourceOriginale`.
- **Témoignage** : un vrai témoignage exige l'accord écrit du client. Un exemple de
  démonstration porte `fictif: true` et le site l'affiche « Témoignage fictif ».
- **Notion** : nouvelle valeur `produit` de la propriété Gabarit et modèle
  **« Nouvelle page de financement »** dans la base Contenus (une section `##` par module,
  dans l'ordre de la page). La recopie Notion (ADR 0021) sait afficher les nouveaux modules.
- **Exemple** : `/fr/financement/pret-petite-entreprise/` et
  `/en/financing/small-business-loan/`, ajoutés au menu sous Financement.

## Hors portée
Le bloc « Aidez-nous à améliorer cette page » (3 échelles) est couvert par le sondage
Formbricks (ADR 0008); l'infolettre et les liens du pied de page sont déjà sur toutes les
pages. Le tableau d'amortissement détaillé et le curseur de montant de bdc.ca ne sont pas
reproduits : la calculatrice du site donne le versement et les intérêts.

## Conséquences
- Une page de financement se crée sans code : remplir le modèle Notion (ou demander à
  Ti-Joe), passer à « Approuvé », Ti-Joe ouvre la PR.
- Les nouveaux modules servent aussi aux campagnes et aux pages de services-conseils.
