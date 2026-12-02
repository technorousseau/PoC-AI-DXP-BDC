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

## Conséquences
- Pas de VM d'outils auto-hébergés, donc ≈ 15 $/mois d'AWS au lieu de ≈ 75 $.
- SaaS américain : seules les données de démonstration y vont. Limite de 2 000 courriels/mois.

## Alternatives écartées
Twenty, EspoCRM, Mautic auto-hébergés (serveur à opérer), Brevo.
