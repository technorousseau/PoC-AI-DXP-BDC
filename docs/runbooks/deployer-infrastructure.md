# Déployer l'infrastructure AWS

**État : écrit et validé, pas encore appliqué.** Terraform s'applique depuis GitHub Actions
(workflow « Infrastructure »), lancé par un humain. Ti-Joe ne l'applique jamais lui-même.

## Une seule fois : préparer l'accès (console AWS)

1. IAM > Fournisseurs d'identité > Ajouter : OpenID Connect,
   URL `https://token.actions.githubusercontent.com`, public `sts.amazonaws.com`.
2. IAM > Rôles > Créer : Identité Web, ce fournisseur, organisation `technorousseau`,
   dépôt `PoC-AI-DXP-BDC`, branche `main`; autorisation `AdministratorAccess` (PoC);
   nom `pocbdc-terraform-github`.
   **Attention** : ce dépôt présente à AWS un « sub » au format avec identifiants
   immuables : `repo:technorousseau@530059/PoC-AI-DXP-BDC@1085177100:ref:refs/heads/main`.
   La politique d'approbation du rôle doit contenir exactement cette valeur (l'assistant
   de la console propose l'ancien format sans identifiants, qui est refusé). L'étape
   « Identité OIDC présentée à AWS » du workflow affiche la valeur réelle en cas de doute.
3. Dans GitHub (Settings > Secrets and variables > Actions) :
   - variable `AWS_TERRAFORM_ROLE_ARN` = ARN du rôle;
   - secret `COURRIEL_ALERTES` = adresse des alertes (secret plutôt que variable : le dépôt
     et ses journaux d'exécution sont publics, un secret est masqué dans les journaux);
   - secret `SITE_IDENTIFIANTS` = `utilisateur:motdepasse` du site (jamais dans Git ni dans le clavardage).

Aucune clé AWS n'est stockée : GitHub emprunte le rôle par OIDC à chaque exécution.

## Appliquer

Actions > **Infrastructure** > **Run workflow** (branche `main`).

1. Lancer avec l'action **plan** : crée au besoin le compartiment d'état
   `pocbdc-terraform-etat-<compte>` et affiche ce qui changerait, sans rien modifier.
   Au tout premier lancement, l'étape attend une minute que le nouveau compartiment soit
   visible avant `terraform init`. Si Terraform échoue, l'exécution est rouge (pipefail).
2. Lire le plan (résumé de l'exécution et journal), puis relancer avec l'action
   **appliquer** : c'est ce lancement volontaire qui vaut approbation.
   **Premier lancement seulement :** Terraform attend la validation du certificat HTTPS,
   qui exige que le domaine soit déjà délégué à Route 53. Pendant que l'exécution tourne,
   copier les 4 serveurs de noms de la zone (console AWS > Route 53 > Zones hébergées >
   `pocbdc.info` > enregistrement NS) et les inscrire chez GoDaddy (voir plus bas).
   La validation suit en général en 15 à 30 minutes (délai maximal de Terraform : 75 min).
   Le certificat et le WAF sont en `us-east-1` (exigence de CloudFront); le reste est en
   `ca-central-1`.
3. Le résumé de l'exécution affiche les serveurs de noms et les variables à reporter.

Le rôle IAM n'accepte que la branche `main` : une branche de travail ne peut pas toucher
à l'infrastructure.

### En local (optionnel)

```bash
cd infra/terraform
cp backend.hcl.exemple backend.hcl   # remplacer <ID_COMPTE>
export TF_VAR_identifiants_site='demo:<mot de passe>' TF_VAR_courriel_alertes='…'
terraform init -backend-config=backend.hcl && terraform plan
```

## Après le premier `apply`

1. **DNS** : inscrire les 4 serveurs de noms chez GoDaddy (Mon domaine > `pocbdc.info` >
   DNS > Serveurs de noms > Modifier > « J'utiliserai mes propres serveurs de noms »). Le certificat ACM se valide ensuite tout seul (quelques minutes à
   quelques heures); relancer `terraform apply` s'il a expiré entre-temps.
2. **GitHub** : créer l'environnement `production` (Settings > Environments) et copier
   les valeurs de la sortie `variables_github` dans les variables du dépôt.
3. **SES** : demander la sortie du bac à sable (console SES > Account dashboard).
4. **Alertes** : confirmer les deux abonnements SNS reçus par courriel.
5. Lancer le workflow « Déploiement » et vérifier `https://www.pocbdc.info/`.

## Changer le mot de passe du site ou les centres

Mot de passe : modifier le secret `SITE_IDENTIFIANTS`. Centres : modifier les fiches
`site/src/data/centres/*.json` (champ `geo` pour la géolocalisation) dans une PR. Puis
**Infrastructure** > **appliquer** : seules les clés du KeyValueStore changent.

## Coût

≈ 15 $ US/mois (WAF ≈ 10 $, le reste quasi gratuit au trafic de démonstration).
Budget AWS avec alertes à 80 % (réel) et 100 % (prévu) du montant `budget_mensuel_usd`.

## Accès au site et erreur 401

Le site est protégé par un identifiant et un mot de passe partagés (secret GitHub
`SITE_IDENTIFIANTS`, copié dans le KeyValueStore CloudFront par Terraform). Un **401**
veut dire que la protection fonctionne : aucun identifiant valide n'a été reçu.

Causes habituelles chez un invité :
- mauvaise adresse (le site est `https://www.pocbdc.info`);
- identifiant ou mot de passe absent, erroné, ou fenêtre de connexion annulée;
- lien ouvert dans le navigateur intégré d'une application (Messenger, LinkedIn,
  Instagram) qui n'affiche pas la fenêtre de connexion : ouvrir dans Chrome, Safari ou Edge;
- mauvais mot de passe gardé en mémoire : fermer le navigateur ou utiliser une fenêtre privée.

Le domaine sans `www` est redirigé vers `www` **avant** la demande de mot de passe, pour
qu'il ne soit demandé qu'une fois. Changer le mot de passe : modifier le secret
`SITE_IDENTIFIANTS`, puis **Infrastructure** > **appliquer**.
