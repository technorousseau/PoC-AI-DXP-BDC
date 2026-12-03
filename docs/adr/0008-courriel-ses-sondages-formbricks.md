# 0008. Courriel de remerciement SES, sondages Formbricks

- Statut : Accepté
- Date : 2026-12-02
- Décideur : Martin

## Décision
Amazon SES envoie le courriel de remerciement dans la langue du visiteur depuis
`ne-pas-repondre@pocbdc.info` (DKIM, SPF, DMARC dans Terraform). Formbricks (offre gratuite)
remplace Qualtrics pour les sondages intégrés au site.

## Conséquences
- Il faut demander à AWS la sortie du « bac à sable » SES avant d'écrire à des adresses
  non vérifiées.
- Formbricks ajoute du JavaScript : chargé seulement sur les pages qui ont un sondage.

## Mise à jour du 3 décembre 2026 : Formbricks branché

- Compte Formbricks Cloud créé par Martin (essai Pro de 14 jours, puis offre gratuite).
- La trousse `@formbricks/js` est chargée sur toutes les pages, mais **seulement après le
  consentement « Mesure d'audience »** (Loi 25) et jamais dans les aperçus de PR. Le code
  pèse environ 4 ko; le reste vient de Formbricks à l'affichage d'un sondage.
- C'est Formbricks qui décide où et quand un sondage s'affiche (déclencheur, pages,
  fréquence). Créer ou modifier un sondage ne demande donc aucune PR :
  [runbook](../runbooks/sondages-formbricks.md).
- La langue du sondage suit celle de la page (`fr` ou `en`).
- Les identifiants Formbricks du site sont publics (dans `site/src/scripts/sondages.ts`).
