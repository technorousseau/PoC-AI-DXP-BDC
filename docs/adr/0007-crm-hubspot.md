# 0007. CRM et automatisation marketing : HubSpot gratuit

- Statut : Accepté
- Date : 2026-12-02
- Décideur : Martin

## Décision
HubSpot CRM gratuit remplace Salesforce et Eloqua pour le PoC (formulaires, contacts,
courriels simples, flux de base).

Mise à jour du 2026-12-02 : la Lambda des formulaires relaie chaque soumission vers HubSpot
par l'**API de soumission de formulaires** (`api.hsforms.com`), et non par l'API CRM.
Raisons : aucune clé secrète à stocker (portail et GUID publics), consentement et page
d'origine enregistrés par HubSpot, flux et listes déclenchables depuis le formulaire.
DynamoDB reste la copie de référence. Voir [Configurer le relais vers HubSpot](../runbooks/configurer-hubspot.md).

Mise à jour du 2026-12-03 (demande de Martin) : les pages de campagne peuvent inclure un
**formulaire de campagne** (module `formulaire`, champs choisis par page). La Lambda le relaie
à un formulaire HubSpot unique, « Campagne PoC », avec trois propriétés de contact :
`campagne_poc`, `langue_poc` et `centre_poc`. Un seul formulaire HubSpot pour toutes les
campagnes plutôt qu'un par campagne : une nouvelle campagne ne demande aucune action dans
HubSpot ni dans AWS, seulement une page; le tri se fait par listes actives sur `campagne_poc`.

## Conséquences
- Pas de VM d'outils auto-hébergés, donc ≈ 15 $/mois d'AWS au lieu de ≈ 75 $.
- SaaS américain : seules les données de démonstration y vont. Limite de 2 000 courriels/mois.

- Ajouter un champ au formulaire de campagne demande de l'ajouter aussi au formulaire
  HubSpot « Campagne PoC » (HubSpot refuse les champs inconnus).

## Alternatives écartées
Twenty, EspoCRM, Mautic auto-hébergés (serveur à opérer), Brevo.
Pour les campagnes : un formulaire HubSpot par campagne (une étape manuelle dans HubSpot et
une application d'Infrastructure à chaque campagne), ou les paramètres UTM seuls (pas de
propriété fiable pour filtrer les contacts).
