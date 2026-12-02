# Configurer le relais vers HubSpot

Chaque soumission de formulaire du site (infolettre, demande) suit ce chemin :

1. CloudFront → API Gateway → Lambda `pocbdc-formulaires`;
2. enregistrement dans DynamoDB (copie de référence, toujours faite);
3. envoi du contact au formulaire HubSpot correspondant (API de soumission de formulaires);
4. courriel de remerciement par SES.

Un échec de HubSpot ou de SES ne bloque jamais la soumission : il est journalisé dans
CloudWatch (`pocbdc-formulaires`, champ `hubspot` = `ok`, `echec` ou `non-configure`).

## Identifiants

Aucune clé secrète : l'API de soumission de HubSpot n'utilise que des identifiants publics
(ils figurent dans tout formulaire HubSpot intégré à une page).

| Variable Terraform | Valeur | Où la trouver |
|---|---|---|
| `hubspot_portail` | Hub ID (`343968409`) | HubSpot > menu du profil, en haut à droite |
| `hubspot_formulaires` | `{ infolettre = "ffa85ad8-…" }` (« Infolettre PoC ») | code d'intégration (`formId`) ou lien de partage |
| `hubspot_api_hote` | `api.hsforms.com` | à changer seulement si les journaux montrent des refus (compte hébergé en `na3`) |

Un type sans GUID n'est pas relayé (il reste dans DynamoDB).

## Ajouter un formulaire

1. Dans HubSpot : **Marketing** > **Formulaires** > **Créer** > « Formulaire intégré »,
   avec au minimum le champ **Courriel** (`email`). Publier.
2. Copier le `formId` du code d'intégration. Un lien de partage `https://<portail en base 36>.share-<région>.hsforms.com/2<GUID en base64url>` contient aussi le GUID : Claude peut le décoder.
3. L'ajouter à `hubspot_formulaires` dans `infra/terraform/variables.tf` (PR).
4. Après la fusion : **Infrastructure** > **appliquer**.

Le témoin `hubspotutk` (s'il existe) est transmis pour relier la soumission à la visite.
Il n'est déposé que si le script de suivi HubSpot est chargé, ce qui n'est pas le cas
pour l'instant (à ajouter dans GTM, après consentement, si on veut le suivi des visites).

## Limites (compte gratuit)

- Données de démonstration seulement (SaaS américain, ADR 0007).
- 2 000 courriels marketing par mois.
