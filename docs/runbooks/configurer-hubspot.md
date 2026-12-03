# Configurer le relais vers HubSpot

Chaque soumission de formulaire du site (infolettre, demande, campagne) suit ce chemin :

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
| `hubspot_formulaires` | `{ infolettre = "ffa85ad8-…", campagne = "514b9b73-…" }` (« Infolettre PoC », « Campagne PoC », créé le 3 décembre 2026) | code d'intégration (`formId`) ou lien de partage |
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

## Formulaire de campagne (champs et étiquettes)

Une page de campagne peut afficher le module `formulaire` (voir
[Publier du contenu](publier-du-contenu.md)). Chaque soumission arrive dans HubSpot avec
trois propriétés qui servent d'étiquettes pour trier les contacts :

| Propriété HubSpot | Nom interne | Exemple |
|---|---|---|
| Campagne PoC | `campagne_poc` | `vaughan-transition-electrique` (même valeur en FR et en EN) |
| Langue PoC | `langue_poc` | `fr` ou `en` |
| Centre PoC | `centre_poc` | `vaughan`, ou `national` |

La page d'origine est aussi enregistrée par HubSpot avec la soumission.

### Mise en place (une seule fois, environ 10 minutes)

1. **Propriétés** : HubSpot > ⚙️ Paramètres > **Propriétés** > objet **Contact** >
   **Créer une propriété**, trois fois : « Campagne PoC », « Langue PoC », « Centre PoC »,
   type **Texte sur une ligne**. Vérifier que le nom interne est exactement celui du tableau.
2. **Formulaire** : **Marketing** > **Formulaires** > **Créer** > « Formulaire intégré »,
   nommé « Campagne PoC ». Champs : Courriel, Prénom, Nom, Nom de l'entreprise, Numéro de
   téléphone, Message, puis les trois propriétés ci-dessus en **champs masqués**. Aucun champ
   obligatoire sauf Courriel (le site gère les champs obligatoires de chaque page). Publier.
   HubSpot refuse une soumission qui contient un champ absent du formulaire : il faut donc
   les 9 champs, même si une page n'en affiche que quelques-uns.
3. **GUID** : donner à Claude le `formId` (ou le lien de partage). Ce n'est pas un secret.
   Claude l'ajoute à `hubspot_formulaires` (clé `campagne`), puis **Infrastructure** > **appliquer**.

Avant l'étape 3, les soumissions de campagne sont gardées dans DynamoDB seulement
(`hubspot` = `non-configure` dans les journaux).

### Trier les contacts par campagne

HubSpot > **CRM** > **Listes** > **Créer une liste** (liste active, contacts) avec le filtre
« Campagne PoC est égal à `vaughan-transition-electrique` ». Le même filtre sert aux flux de
travail (courriel de suivi, tâche pour le centre) et aux vues de la table des contacts. Une
personne qui remplit 2 formulaires garde la dernière campagne dans la propriété; l'historique
complet reste dans l'onglet **Activité** du contact.

## Limites (compte gratuit)

- Données de démonstration seulement (SaaS américain, ADR 0007).
- 2 000 courriels marketing par mois.
