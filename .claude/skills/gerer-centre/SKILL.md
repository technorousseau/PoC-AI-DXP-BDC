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
3. Pour la personnalisation au CDN, ajoute l'id dans `centres_pilotes` et la région dans
   `regions_vers_centres` (ex. `"CA-QC" = "rimouski"`) dans la PR, en expliquant à
   l'humain que ces valeurs s'appliquent avec Terraform (`docs/runbooks/deployer-infrastructure.md`).
4. Ouvre la PR et demande la validation de la BCM concernée (CODEOWNERS du centre).
