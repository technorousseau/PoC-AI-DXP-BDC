# Configurer les courriels de remerciement (Amazon SES)

## Ce que fait le site

Quand une personne s'inscrit à l'infolettre ou envoie une demande, la Lambda
`pocbdc-formulaires` lui envoie aussitôt un courriel de remerciement, en français ou en
anglais selon la langue de la page :

- expéditeur : `ne-pas-repondre@pocbdc.info`;
- objet : « Merci de votre intérêt pour BDC » / « Thank you for your interest in BDC »;
- texte : `infra/lambda/formulaires/index.mjs` (constante `MERCI`).

Un échec d'envoi n'empêche jamais l'enregistrement (DynamoDB) ni le relais vers HubSpot.

Le domaine `pocbdc.info` est vérifié dans SES avec DKIM, SPF et DMARC (enregistrements
créés par Terraform dans Route 53, `infra/terraform/formulaires.tf`).

## Sortir du bac à sable

Un nouveau compte SES est en « bac à sable » : il n'envoie qu'aux adresses vérifiées.
Pour écrire à tous les visiteurs, il faut demander l'accès à la production (une fois) :

Console AWS, région **Canada (Centre) ca-central-1** > **Amazon SES** >
**Tableau de bord du compte** > **Demander l'accès à la production** :

| Champ | Valeur |
|---|---|
| Type de courrier | Transactionnel |
| URL du site | `https://www.pocbdc.info` |
| Langue de contact | English (langue de réponse du soutien AWS; seul choix avec le japonais) |
| Description du cas d'usage | texte ci-dessous |

Le formulaire de la console ne demande plus de description du cas d'usage (décembre 2026).
Si AWS en demande une par courriel, répondre avec ce texte (AWS lit les demandes en anglais) :

> Prototype website for a marketing proof of concept (www.pocbdc.info, password-protected,
> not indexed). SES sends a single transactional thank-you email (FR or EN) from
> ne-pas-repondre@pocbdc.info to a person who has just submitted a form on the site
> (newsletter sign-up or contact request). No marketing campaigns, no purchased or imported
> lists: recipients are only people who entered their own address. Expected volume is under
> 100 emails per month. The domain is verified with DKIM, SPF and DMARC. Bounces and
> complaints are handled by the SES account-level suppression list, and we monitor the
> reputation metrics in the SES dashboard and CloudWatch.

**Statut : accès à la production accordé par AWS le 2 décembre 2026 (dossier de soutien 179623467100027), région ca-central-1.** Le site envoie
donc le courriel de remerciement à toute adresse saisie dans un formulaire.

AWS répond en général en 24 heures. Si la demande est refusée ou que des précisions sont
demandées, répondre dans le même dossier du Centre de soutien.

## Tester

- En bac à sable : vérifier son adresse (SES > **Identités vérifiées** > **Créer une
  identité** > Adresse courriel), puis s'inscrire sur le site avec cette adresse.
- En production : s'inscrire avec n'importe quelle adresse.
- En cas de doute : journaux CloudWatch `/aws/lambda/pocbdc-formulaires` (ligne `SES`).

## Bonnes pratiques

- Courriels transactionnels seulement; les campagnes marketing passent par HubSpot.
- Surveiller les taux de rebond (< 5 %) et de plaintes (< 0,1 %) dans le tableau de bord SES.
