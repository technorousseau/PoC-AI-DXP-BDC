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
- Le groupe d'utilisateurs Cognito et la table de journal/quota sont dans Terraform;
  l'interface `/ti-joe` et son API vers Claude Managed Agents viennent à une étape suivante.
- Martin choisit qui publie et qui approuve.
