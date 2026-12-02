---
name: gerer-images
description: Trouver, ajouter ou vérifier une image (droits, expiration, texte alternatif FR/EN) dans la médiathèque légère du dépôt. À utiliser pour « trouve une image d'usine pour Drummondville ».
---

# Gérer les images

La médiathèque est un dossier Git (`site/src/assets/medias/`) avec, pour chaque image,
un fichier de métadonnées YAML du même nom : `alt_fr`, `alt_en`, `region`, `secteur`,
`droits` (source, licence), `expiration`.

1. Cherche par métadonnées (région, secteur). N'utilise jamais une image expirée ou sans droits.
2. Pour une nouvelle image : demande la source et la licence; refuse une image dont les
   droits sont inconnus.
3. Le texte alternatif décrit l'image utilement, dans les deux langues.
