---
name: gerer-centre
description: Ajouter ou modifier un centre d'affaires pilote (nom, BCM, expertises, téléphone, régions géographiques) et sa personnalisation au CDN. À utiliser pour « ajoute le centre de … », « change la BCM de … ».
---

# Gérer un centre d'affaires

1. Crée ou modifie `site/src/data/centres/<id>.json` (id court, minuscules, sans accents,
   ex. `rimouski`). Champs : voir `site/src/content.config.ts` (collection `centres`).
   `exemple` doit être `false` pour un vrai centre.
2. Ne mets que des informations publiques ou fournies par la BCM. Ne devine jamais un nom,
   un numéro ou une adresse : demande-les.
3. Géolocalisation : renseigne `geo.provinces` (ex. `"CA-BC"`, seulement si le centre est
   seul pilote de sa province) et `geo.villes` (ex. `"CA-ON:kitchener"`, nom de ville en
   minuscules, tirets au lieu des espaces). Terraform lit les fiches pour remplir le
   KeyValueStore : explique à l'humain qu'il faut lancer **Infrastructure** > **appliquer**
   après la fusion (`docs/runbooks/deployer-infrastructure.md`, ADR 0015).
   Indique `source` (page bdc.ca du centre) et `dateSource`. Le téléphone affiché est celui
   marqué « T » sur bdc.ca; n'affiche pas de photo sans accord écrit de la personne :
   utilise `bcm.avatar` (`homme`, `femme` ou `neutre`), choisi par un humain et jamais
   deviné à partir du nom; demande-le si tu ne l'as pas, `neutre` en attendant.
4. Ouvre la PR et demande la validation de la BCM concernée (CODEOWNERS du centre).
