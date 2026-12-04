# 0004. Tests A/B : GrowthBook + affectation au CDN

- Statut : Accepté
- Date : 2026-12-02 (mise en œuvre le 2026-12-03)
- Décideur : Martin

## Décision
GrowthBook (offre infonuagique gratuite) définit les tests et calcule les résultats.
L'affectation des visiteurs se fait dans la fonction CloudFront (aucun scintillement,
aucun JavaScript). GrowthBook lit les données GA4 via l'export BigQuery.

## Mise en œuvre (3 décembre 2026)
- **Un test = une fiche** `site/src/data/experiences/<test>.json` : titre, hypothèse,
  métrique, URL testées (FR et EN), part de la variante B (%), actif ou non. Terraform lit
  les mêmes fiches et publie les tests actifs dans le KeyValueStore (clé `experiences`).
- **La variante B vit dans la page** (`varianteB` dans l'en-tête) : seuls les modules qui
  changent y sont écrits; chacun remplace le premier module du même type. Le build produit
  la page B sous `/ab/<test>/…` (aussi pour chaque variante régionale) et vérifie que les
  pages A et B existent et diffèrent.
- **Affectation au CDN** (fonction « entrée », après la personnalisation régionale) :
  `?ab=a|b` pour vérifier > témoin `bdc_ab_<test>` > tirage selon la part de B. La page pose
  le témoin (30 jours) pour que le visiteur garde sa variante.
- **Témoin fonctionnel** : `bdc_ab_<test>` ne contient que `a` ou `b`, aucun identifiant; il
  est classé « nécessaire » (cohérence de l'affichage) et nommé dans le bandeau. À faire
  valider par la personne responsable de la vie privée avant un test en production.
- **Mesure après consentement seulement** : la page signale `experiment_viewed`
  (`experiment_id`, `variation_id` 0 = A, 1 = B) et la confirmation d'un formulaire signale
  `formulaire_envoye` (`type_formulaire`, `campagne`). Ces événements attendent le choix du
  visiteur et partent vers GTM seulement si la mesure d'audience est acceptée.
- **Fin d'un test** : passer `actif` à `false` (la page B reste générée tant que
  `varianteB` existe, pour qu'aucun visiteur déjà dirigé vers B ne tombe sur une page
  introuvable), puis retirer `varianteB` dans une PR suivante.
- Premier test : accroche du héros de la campagne Vaughan (FR et EN), métrique = envois du
  formulaire de la campagne.

## Conséquences
- Il faut activer l'export GA4 → BigQuery (bac à sable gratuit : export quotidien, tables
  conservées 60 jours) et relier GrowthBook à BigQuery avec un compte de service en lecture.
- Lancer ou arrêter un test = une PR fusionnée, puis « Infrastructure » (planifier, appliquer).
- Le trafic du PoC (site protégé) est trop faible pour un résultat statistiquement
  significatif : le PoC démontre la chaîne complète, pas un gain de conversion.
- L'offre gratuite limite le nombre d'usagers; Ti-Joe peut aussi produire les rapports.

## Alternatives écartées
Optimizely Web (licence, scintillement), PostHog, analyse GA4 seule.
