# Configurer l'assistant du site

L'assistant (bouton « Une question? ») répond aux visiteurs avec le contenu du site.
Décision : [ADR 0019](../adr/0019-assistant-du-site.md).

## Activation (une seule fois, Martin)
1. **Clé API** : dans la console Claude (platform.claude.com), créer une clé nommée
   « pocbdc-assistant » et fixer une limite de dépense mensuelle pour l'espace de travail
   (ex. 20 $ US). Ne jamais la coller dans le clavardage, GitHub ou un fichier.
2. **Infrastructure** : après la fusion de la PR, lancer le workflow Infrastructure avec
   « plan », vérifier les ajouts (fonction `pocbdc-assistant`, table `pocbdc-quotas-assistant`,
   paramètre `/pocbdc/assistant/cle-anthropic`, route `POST /api/assistant`), puis « appliquer ».
3. **Coller la clé** : console AWS > Systems Manager > Parameter Store >
   `/pocbdc/assistant/cle-anthropic` > Modifier > coller la clé > Enregistrer.
   La fonction la lit au démarrage (quelques minutes au plus).
4. **Tester** : ouvrir www.pocbdc.info, cliquer « Une question? » et demander par exemple
   « Que change la fusion BDC-EDC pour moi? ».

## Réglages
| Réglage | Où | Valeur |
|---|---|---|
| Questions par visiteur et par jour | `quota_assistant_visiteur` (Terraform) | 30 |
| Questions par jour, au total | `quota_assistant_global` | 400 |
| Appels simultanés | `assistant_concurrence` | 5 |
| Modèle et ton | `infra/lambda/assistant/index.mjs` (`MODELE`, `SYSTEME`) | Claude Sonnet 5.5 |

## Suivi
- Coûts et usage : CloudWatch, groupe `/aws/lambda/pocbdc-assistant`, lignes
  `"evenement":"assistant"` (jetons lus en cache, écrits, en sortie).
- Questions posées : GA4, événement `assistant_question` (nombre seulement, sans texte).
- Erreurs : lignes `assistant_erreur` (`cle_api` = clé absente ou invalide).

## Couper l'assistant
Mettre `assistant_concurrence` à 0 et appliquer l'infrastructure : la bulle reste, mais
l'API répond « non disponible ».
