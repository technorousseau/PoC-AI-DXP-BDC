# 0013. Contrôle des coûts de Claude

- Statut : Accepté
- Date : 2026-12-02
- Décideur : Martin (toutes les mesures retenues)

## Décision
1. **Crédits API prépayés**, rechargement automatique **désactivé** (départ : 100 $ US),
   plus une limite de dépense mensuelle dans la console Anthropic.
2. **Plafond par tâche GitHub** : `--max-budget-usd 2` (5 $ avec l'étiquette `opus`) et
   `--max-turns 40` dans `.github/workflows/ti-joe.yml`; délai maximal de 30 minutes.
3. **Quota par personne** dans l'Espace Ti-Joe (ex. 10 demandes par jour), table
   DynamoDB `demandes-ti-joe`.
4. **Modèle** : Claude Sonnet 5.5 par défaut (2 $/10 $ US par million de jetons
   entrée/sortie); Claude Opus 5.5 (4 $/20 $) seulement pour les grosses migrations,
   sur demande explicite (étiquette `opus`). Mise en cache des instructions.
5. **Mesure** : le coût de chaque tâche est consigné (résumé du job + artefact) et un
   rapport hebdomadaire ouvre un ticket « Coûts Ti-Joe » (`rapport-couts.yml`).

## Conséquences
- Une tâche qui atteint son plafond s'arrête : la PR peut être incomplète, Ti-Joe le dit.
- Les chiffres réels alimentent le TCO sur 5 ans du dossier d'affaires.
- Les tarifs sont ceux publiés par Anthropic en novembre 2026; à revérifier avant le
  dossier d'affaires.
