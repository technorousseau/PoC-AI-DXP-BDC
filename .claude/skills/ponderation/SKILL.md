---
name: ponderation
description: Mettre un sujet en avant (national ou régional) pendant une période, avec retour automatique. À utiliser pour « mets la défense en avant partout pendant deux semaines ».
---

# Pondération temporaire

1. Identifie les pages et modules concernés (ex. tuiles « Découvrez également », héros).
2. Crée la mise en avant avec une date d'`expiration` : la page ou la variante mise en avant
   disparaît d'elle-même au build suivant l'expiration (voir `site/src/lib/pages.ts`).
3. Dans la PR, indique clairement la date de retour automatique et ce qui sera rétabli.
4. Demande confirmation à la personne qui a fait la demande avant fusion.
