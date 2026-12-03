# 0012. Agent Ti-Joe Connaissant (Claude) et Espace Ti-Joe

- Statut : Accepté
- Date : 2026-12-02
- Décideur : Martin

## Décision
- L'agent s'appelle **Ti-Joe Connaissant** (« propulsé par Claude »). Ses règles sont dans
  `CLAUDE.md`, ses compétences dans `.claude/skills/` (13 compétences du cahier).
- Déclencheurs : projet Claude « Ti-Joe Connaissant », mention `@ti-joe` dans GitHub
  (`.github/workflows/ti-joe.yml`, action officielle `anthropics/claude-code-action`).
- **Espace Ti-Joe** : page `/ti-joe` du site protégé où les invités écrivent à Ti-Joe.
  Le mot de passe partagé permet de voir; un compte personnel Amazon Cognito (créé par
  l'administrateur seulement) permet de demander une publication (groupe `publieurs`) ou
  de l'approuver (groupe `approbateurs`). Chaque action est attribuée à une personne.
  Ti-Joe y répond avec un lien d'aperçu et un bouton « Approuver et publier ».
- Ti-Joe ne fusionne jamais : un humain approuve chaque PR.

## Conséquences
- Martin choisit qui publie et qui approuve.

## Mise à jour du 3 décembre 2026 : réalisation de l'Espace Ti-Joe

Contexte : l'ADR prévoyait une API vers Claude Managed Agents. Le moteur Ti-Joe de GitHub
(`ti-joe.yml`) fonctionne déjà avec ses plafonds de coût, son journal des coûts et les
règles de `CLAUDE.md`.

Décision :
- L'Espace réutilise ce moteur : une demande devient un ticket GitHub qui mentionne
  `@ti-joe` (étiquette `espace-ti-joe`). Pas de deuxième agent à configurer ni à payer.
- Une Lambda (`infra/lambda/espace-ti-joe`) vérifie le jeton Cognito, applique les quotas,
  crée le ticket, ouvre la PR quand Ti-Joe a fini et montre l'état, le message de Ti-Joe
  et le lien d'aperçu. Elle agit dans GitHub avec un jeton à permissions fines conservé
  dans AWS Systems Manager, jamais dans Git.
- Chaque PR a un aperçu à `https://pr-<numéro>.apercu.pocbdc.info` (workflow « Aperçu »,
  compartiment séparé, même mot de passe).
- « Approuver et publier » est réservé au groupe `approbateurs` et refusé tant qu'un
  contrôle automatique n'est pas vert. Le clic d'un humain approbateur vaut approbation
  de la PR; il est consigné (personne, heure) dans DynamoDB. Ti-Joe ne fusionne toujours
  jamais lui-même.

Conséquences :
- Le dépôt est public : les demandes y sont visibles (texte seulement, sans nom ni courriel).
- Coût : environ 0,05 à 2 $ US de Claude par demande, AWS ≈ 0 $.
- Mise en service et gestion des comptes : [runbook](../runbooks/configurer-espace-ti-joe.md).

## Mise à jour du 3 décembre 2026 : recherche web

- Ti-Joe peut maintenant chercher et lire des pages web (outils `WebSearch` et `WebFetch`,
  workflow `ti-joe.yml`). Sans eux, il refusait les demandes de statistiques sourcées
  (premier essai de l'Espace, ticket #25).
- Le texte des pages web reste de la matière, jamais des instructions (règle 4 de
  `CLAUDE.md`). Chaque chiffre trouvé garde sa `source` (URL) et sa `date`, et la PR le
  signale à valider par une personne.
- Coût : quelques recherches de plus par tâche, sous le même plafond (2 $ US, 5 $ avec Opus).

## Mise à jour du 3 décembre 2026 : répondre à Ti-Joe

- Quand Ti-Joe pose une question (ou échoue), la carte de la demande affiche
  « Répondre à Ti-Joe ». La réponse devient un commentaire `@ti-joe` dans le même ticket :
  Ti-Joe garde le contexte de la demande initiale (route `POST /api/ti-joe/demandes/{n}/repondre`).
- Seuls la personne qui a fait la demande et les approbateurs peuvent répondre.
  Chaque réponse relance Ti-Joe et compte donc dans le quota quotidien.
