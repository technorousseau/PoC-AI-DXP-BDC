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

## Prise de rendez-vous (HubSpot Meetings)

Le module `rendez-vous` ([ADR 0024](../adr/0024-prise-de-rendez-vous.md)) affiche un bouton
« Choisir une plage horaire » qui ouvre une page de réservation HubSpot dans un nouvel onglet.
Le compte gratuit permet **une** page de réservation « One-on-One ».

### Créer le lien (une seule fois, environ 10 minutes)

1. **Relier le calendrier** : HubSpot > photo de profil > **Profil et préférences** >
   **Calendrier** > connecter Google Agenda ou Outlook (pour que seules vos plages libres
   soient offertes).
2. **Ventes** > **Planificateur de réunions** (Meetings Scheduler; sous **Plus** si le menu
   ne l'affiche pas) > **Créer une page de planification** > **One-on-One**.
3. **Aperçu** : nom interne « Rendez-vous directeur de comptes PoC », titre
   « Rencontre avec un directeur de comptes BDC », lieu « Visioconférence » (ou Google Meet),
   courte description. **Suivant**.
4. **Planification** : URL de la page (lettres, chiffres et traits d'union; elle ne peut plus
   changer ensuite, ex. `pocbdc-directeur-comptes`), durée **30 minutes**, disponibilités
   (ex. lundi au vendredi, 9 h à 16 h), délai minimal d'avis (ex. 24 h). **Suivant**.
5. **Formulaire** : garder Prénom, Nom, Courriel; ajouter « Nom de l'entreprise » (facultatif).
   Confirmation : message de remerciement par défaut. **Créer la page de planification**.
6. **Copier le lien de partage** (forme `https://meetings-na3.hubspot.com/<url-choisie>`) et le
   donner à Claude (ce n'est pas un secret). Claude l'ajoute au module (`url:`) dans les pages
   FR et EN; sans lien, le bouton mène au formulaire de la campagne.

### Bon à savoir

- Le rendez-vous réservé crée ou met à jour le contact dans HubSpot (onglet **Réunions**).
- La page HubSpot est en anglais ou en français selon la langue du navigateur; le site n'y
  charge aucun script ni témoin.
- Un seul calendrier avec le compte gratuit : plusieurs directeurs de comptes demandent Sales Hub.

## Clavardage avec un conseiller

Le panneau « Une question? » offre « Parler à un conseiller » du lundi au vendredi, de 8 h à
16 h, à l'heure de la province du visiteur ([ADR 0034](../adr/0034-conseiller-humain-clavardage.md)).
Le clavardage est celui de HubSpot (gratuit). À faire une seule fois, environ 15 minutes
(les libellés de HubSpot peuvent varier un peu).

1. **Vérifier le code de suivi** : Paramètres (roue dentée) > **Suivi et analytique** >
   **Code de suivi**. L'adresse du script doit être `https://js-na3.hs-scripts.com/343968409.js`.
   Si elle est différente, la donner à Claude (ce n'est pas un secret) : elle est dans
   `site/src/components/Assistant.astro` (`HUBSPOT_SCRIPT`). Ne pas installer ce code ailleurs :
   le site le charge seulement au clic sur le bouton.
2. **Relier le clavardage** : Paramètres > **Boîte de réception** (Inbox) > **Boîtes de
   réception** > **Connecter un canal** > **Clavardage** (Chat). Choisir l'équipe ou les
   personnes qui répondent (au début : Martin). Couleur : rouge BDC `#E00000`.
3. **Créer le flux de clavardage** (chatflow) proposé ensuite, type **Clavardage en direct**
   (Live chat) :
   - message d'accueil FR : « Bonjour! Un conseiller de BDC vous répond. Quelle est votre
     question? » (créer un second flux en anglais si besoin, ciblé sur les pages `/en/`);
   - **Ciblage** : site `www.pocbdc.info`, toutes les pages;
   - **Disponibilité** : toujours afficher le clavardage (le site gère déjà les heures par
     région); si personne n'est disponible, demander le courriel du visiteur;
   - **Témoins** : laisser la bannière de témoins HubSpot désactivée (le site a la sienne).
   **Publier** le flux.
4. **Recevoir les messages** : installer l'application mobile HubSpot (ou garder l'onglet
   Boîte de réception ouvert) et activer les notifications de nouvelles conversations.
5. **Tester** : sur `https://www.pocbdc.info/fr/a-propos/?conseiller=ouvert`, ouvrir « Une
   question? » > **Parler à un conseiller**, écrire un message et répondre depuis HubSpot.
   `?region=CA-BC` simule un visiteur de la Colombie-Britannique.

### Bon à savoir

- La province du visiteur apparaît dans l'adresse de la page de la conversation
  (`region_conseiller=CA-AB`) : on peut s'en servir pour confier la conversation au bon centre.
- Le routage automatique par centre, les files d'attente et les rapports de centre de contacts
  demandent un forfait payant (Service Hub).
- Hors des heures d'ouverture, le bouton n'est pas offert; le panneau affiche les heures de la
  région et la prochaine ouverture.

## Limites (compte gratuit)

- Données de démonstration seulement (SaaS américain, ADR 0007).
- 2 000 courriels marketing par mois.
