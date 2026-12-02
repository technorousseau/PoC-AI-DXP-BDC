---
name: planifier
description: Programmer la publication ou le retrait d'une page à une date et une heure. À utiliser pour « publie cette page demain à 14 h ».
---

# Planifier une publication

1. Mets `publication` (date et heure avec fuseau, ex. `2026-12-10T14:00:00-05:00`) et, si
   pertinent, `expiration` dans l'en-tête de la page. Une page n'apparaît qu'entre ces dates.
2. Le site étant statique, un build doit avoir lieu après l'heure prévue : indique dans la
   PR qu'un déclenchement manuel du workflow « Déploiement » ou un déploiement planifié
   est nécessaire à cette heure (voir `docs/runbooks/publier-du-contenu.md`).
3. L'approbation se fait avant la date : la PR peut être fusionnée à l'avance.
