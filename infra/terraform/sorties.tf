output "serveurs_de_noms" {
  description = "À inscrire chez le registraire de pocbdc.info."
  value       = aws_route53_zone.principale.name_servers
}

output "url_site" {
  value = "https://${local.www}/"
}

# Valeurs à copier dans les variables du dépôt GitHub (Settings > Variables).
output "variables_github" {
  value = {
    AWS_ROLE_ARN               = aws_iam_role.publication.arn
    SITE_BUCKET                = aws_s3_bucket.site.bucket
    CLOUDFRONT_DISTRIBUTION_ID = aws_cloudfront_distribution.site.id
    APERCU_ROLE_ARN            = aws_iam_role.apercu.arn
    APERCU_BUCKET              = aws_s3_bucket.apercus.bucket
  }
}

output "cognito_espace_ti_joe" {
  value = {
    user_pool_id = aws_cognito_user_pool.espace_ti_joe.id
    client_id    = aws_cognito_user_pool_client.espace_ti_joe.id
    domaine      = "${aws_cognito_user_pool_domain.espace_ti_joe.domain}.auth.${var.region}.amazoncognito.com"
  }
}
