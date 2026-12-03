# 0009. Recherche Pagefind, médiathèque légère dans Git

- Statut : Accepté
- Date : 2026-12-02
- Décideur : Martin

## Décision
Pagefind génère un index de recherche statique au build (FR et EN séparés, aucun serveur).
Le DAM (Digizuite) est remplacé par un dossier `site/src/assets/medias/` où chaque image a
un fichier de métadonnées (texte alternatif FR/EN, région, secteur, droits, expiration).

## Conséquences
- Répond à la question du cahier : une solution légère suffit pour le PoC.
- Les variantes régionales sont exclues de l'index pour éviter les doublons.
- Complété le 3 décembre 2026 par l'[ADR 0020](0020-mediatheque.md) : page Médiathèque, point focal.
