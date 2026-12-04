---
name: gerer-images
description: Trouver, ajouter ou vérifier une image (droits, expiration, texte alternatif FR/EN, point focal) dans la médiathèque du dépôt. À utiliser pour « trouve une image d'usine pour Drummondville » ou une demande de point focal venue de la Médiathèque.
---

# Gérer les images

La médiathèque est le dossier `site/src/assets/medias/` (ADR 0009 et 0020) : pour chaque
image, une fiche YAML du même nom, validée au build (`src/content.config.ts`) :
`fichier`, `titre`, `alt_fr`, `alt_en`, `region`, `secteur`, `mots_cles`,
`droits` (source, licence), `expiration`, `point_focal` (x et y en %, 0 à 100).

1. Cherche par métadonnées (région, secteur, mots-clés). N'utilise jamais une image expirée
   ou sans droits.
2. Pour une nouvelle image : demande la source et la licence; refuse une image dont les
   droits sont inconnus. Aucune photo de personne réelle sans autorisation écrite.
3. Le texte alternatif décrit l'image utilement, dans les deux langues (10 caractères et plus).
4. Pour afficher une image dans une page, mets son identifiant (nom de la fiche sans `.yml`)
   dans le champ `image` du module `heros`, dans le champ `image` d'une carte (`cartes`,
   `tuiles`), ou dans un module `{ type: image, image: <id>, legende: "…", format: 16/9 }`
   (formats : 16/9, 21/9, 4/3, 1/1). Fais-le en FR et en EN dans la même PR. Une demande
   « Ajouter l'image … » vient du bouton « Utiliser cette image » de la Médiathèque : si la
   page ou l'endroit n'est pas précisé, demande-le au lieu de deviner. Le build produit l'AVIF et le WebP; ne convertis
   jamais une image à la main.
5. Demande de point focal (« Médiathèque: mettre le point focal de l'image … à x: …, y: … ») :
   modifie seulement la ligne `point_focal` de la fiche indiquée, vérifie que x et y sont entre
   0 et 100, puis ouvre la PR. Rien d'autre ne change.
