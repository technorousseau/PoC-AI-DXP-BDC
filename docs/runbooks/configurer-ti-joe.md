# Configurer Ti-Joe et ses coûts

## Clé API et plafonds (console Anthropic)

1. Créer un espace de travail « Ti-Joe » dans la console Anthropic.
2. Acheter des crédits prépayés (départ suggéré : 100 $ US) et **désactiver le
   rechargement automatique**.
3. Fixer une limite de dépense mensuelle sur l'espace de travail.
4. Créer une clé API dans cet espace et l'ajouter au dépôt : Settings > Secrets and
   variables > Actions > `ANTHROPIC_API_KEY`.

## Déclencheur GitHub `@ti-joe`

- Installer l'application Claude sur le dépôt (déjà fait).
- Écrire `@ti-joe <demande>` dans un ticket ou un commentaire de PR. Seules les personnes
  ayant un accès en écriture au dépôt peuvent le déclencher.
- Par défaut : Claude Sonnet 5.5, 40 étapes maximum, 2 $ US maximum par tâche.
  Poser l'étiquette `opus` sur le ticket pour une grosse tâche (Opus 5.5, 5 $ maximum).
- Le coût de chaque tâche apparaît dans le résumé du job; un ticket « Coûts Ti-Joe » est
  ouvert chaque lundi.

Les valeurs se changent dans `.github/workflows/ti-joe.yml` (voir ADR 0013).

## Projet Claude « Ti-Joe Connaissant »

Créer un projet dans l'app Claude, coller le contenu de `CLAUDE.md` dans ses instructions
et brancher les connecteurs GitHub, Notion et Google Analytics.
