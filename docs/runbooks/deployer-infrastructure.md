# Déployer l'infrastructure AWS

**État : écrit et validé (`terraform validate`), pas encore appliqué.** Ti-Joe n'applique
jamais Terraform lui-même : une personne avec l'accès AWS le fait.

## Une seule fois : préparer l'état Terraform

```bash
aws s3api create-bucket --bucket pocbdc-terraform-etat-<ID_COMPTE> \
  --region ca-central-1 --create-bucket-configuration LocationConstraint=ca-central-1
aws s3api put-bucket-versioning --bucket pocbdc-terraform-etat-<ID_COMPTE> \
  --versioning-configuration Status=Enabled
cd infra/terraform
cp backend.hcl.exemple backend.hcl          # remplacer <ID_COMPTE>
cp terraform.tfvars.exemple terraform.tfvars # mettre courriel_alertes
```

## Appliquer

```bash
export TF_VAR_identifiants_site='demo:<mot de passe partagé>'
terraform init -backend-config=backend.hcl
terraform plan -out plan.tfplan
terraform apply plan.tfplan
```

## Après le premier `apply`

1. **DNS** : inscrire les `serveurs_de_noms` (sortie Terraform) chez le registraire de
   `pocbdc.info`. Le certificat ACM se valide ensuite tout seul (quelques minutes à
   quelques heures); relancer `terraform apply` s'il a expiré entre-temps.
2. **GitHub** : créer l'environnement `production` (Settings > Environments) et copier
   les valeurs de la sortie `variables_github` dans les variables du dépôt.
3. **SES** : demander la sortie du bac à sable (console SES > Account dashboard).
4. **Alertes** : confirmer les deux abonnements SNS reçus par courriel.
5. Lancer le workflow « Déploiement » et vérifier `https://www.pocbdc.info/`.

## Changer le mot de passe du site ou les centres

Modifier `TF_VAR_identifiants_site`, `centres_pilotes` ou `regions_vers_centres` puis
`terraform apply` : seules les clés du KeyValueStore changent, sans redéploiement.

## Coût

≈ 15 $ US/mois (WAF ≈ 10 $, le reste quasi gratuit au trafic de démonstration).
Budget AWS avec alertes à 80 % (réel) et 100 % (prévu) du montant `budget_mensuel_usd`.
