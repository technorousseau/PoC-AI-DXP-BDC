# Aperçus des PR : chaque PR du dépôt est publiée à https://pr-<numéro>.apercu.pocbdc.info
# (workflow « Aperçu »), derrière le même mot de passe que le site. L'Espace Ti-Joe montre
# ce lien avant le bouton « Approuver et publier ». Compartiment distinct du site (le
# déploiement synchronise le site avec --delete) et vidé automatiquement après 30 jours.

locals {
  domaine_apercu = "apercu.${var.domaine}"
}

resource "aws_s3_bucket" "apercus" {
  bucket        = "${local.nom}-apercus-${data.aws_caller_identity.courant.account_id}"
  force_destroy = true
}

resource "aws_s3_bucket_public_access_block" "apercus" {
  bucket                  = aws_s3_bucket.apercus.id
  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

resource "aws_s3_bucket_server_side_encryption_configuration" "apercus" {
  bucket = aws_s3_bucket.apercus.id
  rule {
    apply_server_side_encryption_by_default {
      sse_algorithm = "AES256"
    }
  }
}

resource "aws_s3_bucket_lifecycle_configuration" "apercus" {
  bucket = aws_s3_bucket.apercus.id
  rule {
    id     = "expiration-apercus"
    status = "Enabled"
    filter {}
    expiration {
      days = 30
    }
  }
}

data "aws_iam_policy_document" "apercus" {
  statement {
    actions   = ["s3:GetObject"]
    resources = ["${aws_s3_bucket.apercus.arn}/*"]
    principals {
      type        = "Service"
      identifiers = ["cloudfront.amazonaws.com"]
    }
    condition {
      test     = "StringEquals"
      variable = "AWS:SourceArn"
      values   = [aws_cloudfront_distribution.apercu.arn]
    }
  }
}

resource "aws_s3_bucket_policy" "apercus" {
  bucket = aws_s3_bucket.apercus.id
  policy = data.aws_iam_policy_document.apercus.json
}

# Certificat générique *.apercu.pocbdc.info (us-east-1, exigence de CloudFront).
resource "aws_acm_certificate" "apercu" {
  provider          = aws.us_east_1
  domain_name       = "*.${local.domaine_apercu}"
  validation_method = "DNS"
  lifecycle {
    create_before_destroy = true
  }
}

resource "aws_route53_record" "validation_apercu" {
  for_each = {
    for o in aws_acm_certificate.apercu.domain_validation_options : o.domain_name => {
      name   = o.resource_record_name
      record = o.resource_record_value
      type   = o.resource_record_type
    }
  }
  zone_id         = aws_route53_zone.principale.zone_id
  name            = each.value.name
  type            = each.value.type
  records         = [each.value.record]
  ttl             = 300
  allow_overwrite = true
}

resource "aws_acm_certificate_validation" "apercu" {
  provider                = aws.us_east_1
  certificate_arn         = aws_acm_certificate.apercu.arn
  validation_record_fqdns = [for r in aws_route53_record.validation_apercu : r.fqdn]
}

resource "aws_cloudfront_function" "apercu" {
  name                         = "${local.nom}-apercu"
  runtime                      = "cloudfront-js-2.0"
  comment                      = "Mot de passe et routage pr-N.apercu vers le dossier pr-N/"
  publish                      = true
  code                         = templatefile("${path.module}/fonctions/apercu.js", { kvs_id = aws_cloudfront_key_value_store.config.id })
  key_value_store_associations = [aws_cloudfront_key_value_store.config.arn]
}

resource "aws_cloudfront_distribution" "apercu" {
  enabled         = true
  is_ipv6_enabled = true
  http_version    = "http2and3"
  comment         = "Aperçus des PR du PoC bdc.ca agentique"
  aliases         = ["*.${local.domaine_apercu}"]
  price_class     = "PriceClass_100"
  web_acl_id      = aws_wafv2_web_acl.site.arn

  origin {
    origin_id                = "s3-apercus"
    domain_name              = aws_s3_bucket.apercus.bucket_regional_domain_name
    origin_access_control_id = aws_cloudfront_origin_access_control.site.id
  }

  default_cache_behavior {
    target_origin_id           = "s3-apercus"
    viewer_protocol_policy     = "redirect-to-https"
    allowed_methods            = ["GET", "HEAD"]
    cached_methods             = ["GET", "HEAD"]
    compress                   = true
    cache_policy_id            = data.aws_cloudfront_cache_policy.desactive.id
    response_headers_policy_id = aws_cloudfront_response_headers_policy.securite.id

    function_association {
      event_type   = "viewer-request"
      function_arn = aws_cloudfront_function.apercu.arn
    }
  }

  restrictions {
    geo_restriction {
      restriction_type = "none"
    }
  }

  viewer_certificate {
    acm_certificate_arn      = aws_acm_certificate_validation.apercu.certificate_arn
    ssl_support_method       = "sni-only"
    minimum_protocol_version = "TLSv1.2_2021"
  }
}

resource "aws_route53_record" "apercu" {
  for_each = toset(["A", "AAAA"])
  zone_id  = aws_route53_zone.principale.zone_id
  name     = "*.${local.domaine_apercu}"
  type     = each.value
  alias {
    name                   = aws_cloudfront_distribution.apercu.domain_name
    zone_id                = aws_cloudfront_distribution.apercu.hosted_zone_id
    evaluate_target_health = false
  }
}

# Rôle du workflow « Aperçu » : seulement pour les PR de ce dépôt (les PR venant d'une
# copie du dépôt n'obtiennent pas de jeton OIDC), et seulement le compartiment d'aperçus.
data "aws_iam_policy_document" "apercu_confiance" {
  statement {
    actions = ["sts:AssumeRoleWithWebIdentity"]
    principals {
      type        = "Federated"
      identifiers = [data.aws_iam_openid_connect_provider.github.arn]
    }
    condition {
      test     = "StringEquals"
      variable = "token.actions.githubusercontent.com:aud"
      values   = ["sts.amazonaws.com"]
    }
    condition {
      test     = "StringEquals"
      variable = "token.actions.githubusercontent.com:sub"
      values   = ["repo:${var.sujet_oidc_depot}:pull_request"]
    }
  }
}

resource "aws_iam_role" "apercu" {
  name               = "${local.nom}-apercu-github"
  assume_role_policy = data.aws_iam_policy_document.apercu_confiance.json
}

data "aws_iam_policy_document" "apercu" {
  statement {
    actions   = ["s3:ListBucket"]
    resources = [aws_s3_bucket.apercus.arn]
  }
  statement {
    actions   = ["s3:PutObject", "s3:DeleteObject"]
    resources = ["${aws_s3_bucket.apercus.arn}/*"]
  }
}

resource "aws_iam_role_policy" "apercu" {
  role   = aws_iam_role.apercu.id
  policy = data.aws_iam_policy_document.apercu.json
}
