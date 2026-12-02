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
