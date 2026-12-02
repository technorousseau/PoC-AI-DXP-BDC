# 0002. AWS ca-central-1 sans serveur, tout en Terraform

- Statut : Accepté
- Date : 2026-12-02
- Décideur : Martin

## Contexte
Données au Canada, coût minimal, infrastructure recréable.

## Décision
S3 + CloudFront (Functions, KeyValueStore) + WAF + Route 53/ACM + API Gateway/Lambda/
DynamoDB + SES + Cognito + CloudWatch/Budgets, décrits dans `infra/terraform/`. Publication
par GitHub Actions avec un rôle IAM obtenu par OIDC (aucune clé AWS dans GitHub).

## Conséquences
- Environ 15 $ US/mois; budget AWS avec alertes à 80 % et 100 %.
- CloudFront impose le certificat ACM et le WAF en us-east-1 (seules ressources hors Canada,
  aucune donnée de visiteur n'y est stockée).
- Pas de machine virtuelle (les outils libres auto-hébergés ont été écartés, voir 0007).

## Alternatives écartées
VM EC2 t4g.large pour des outils libres (≈ 60 $/mois), Cloudflare (hors AWS).
