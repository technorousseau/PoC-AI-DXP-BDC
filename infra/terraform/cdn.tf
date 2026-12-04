# CloudFront : CDN, protection par mot de passe, personnalisation et en-têtes de sécurité.

resource "aws_cloudfront_key_value_store" "config" {
  name    = "${local.nom}-config"
  comment = "Identifiants de démonstration, centres pilotes et correspondances géographiques"
}

resource "aws_cloudfrontkeyvaluestore_keys_exclusive" "config" {
  key_value_store_arn = aws_cloudfront_key_value_store.config.arn

  resource_key_value_pair {
    key   = "auth"
    value = base64encode(var.identifiants_site)
  }
  resource_key_value_pair {
    key   = "centres"
    value = jsonencode(local.centres_pilotes)
  }
  resource_key_value_pair {
    key   = "pages_regionales"
    value = jsonencode(var.pages_regionales)
  }
  resource_key_value_pair {
    key   = "experiences"
    value = jsonencode(local.experiences_actives)
  }
  dynamic "resource_key_value_pair" {
    for_each = local.provinces_vers_centres
    content {
      key   = "geo:${resource_key_value_pair.key}"
      value = resource_key_value_pair.value
    }
  }
  dynamic "resource_key_value_pair" {
    for_each = local.villes_vers_centres
    content {
      key   = "ville:${resource_key_value_pair.key}"
      value = resource_key_value_pair.value
    }
  }
}

resource "aws_cloudfront_function" "entree" {
  name                         = "${local.nom}-entree"
  runtime                      = "cloudfront-js-2.0"
  comment                      = "Mot de passe, redirections, personnalisation régionale, tests A/B, index.html"
  publish                      = true
  code                         = templatefile("${path.module}/fonctions/entree.js", { kvs_id = aws_cloudfront_key_value_store.config.id })
  key_value_store_associations = [aws_cloudfront_key_value_store.config.arn]
}

resource "aws_cloudfront_origin_access_control" "site" {
  name                              = "${local.nom}-site"
  origin_access_control_origin_type = "s3"
  signing_behavior                  = "always"
  signing_protocol                  = "sigv4"
}

# Les en-têtes de géolocalisation doivent être demandés pour être lisibles par la fonction.
resource "aws_cloudfront_origin_request_policy" "geo" {
  name = "${local.nom}-geo"
  headers_config {
    header_behavior = "whitelist"
    headers {
      items = ["CloudFront-Viewer-Country", "CloudFront-Viewer-Country-Region", "CloudFront-Viewer-City"]
    }
  }
  cookies_config {
    cookie_behavior = "none"
  }
  query_strings_config {
    query_string_behavior = "none"
  }
}

resource "aws_cloudfront_response_headers_policy" "securite" {
  name = "${local.nom}-securite"

  security_headers_config {
    strict_transport_security {
      access_control_max_age_sec = 63072000
      include_subdomains         = true
      preload                    = false
      override                   = true
    }
    content_type_options {
      override = true
    }
    frame_options {
      frame_option = "SAMEORIGIN"
      override     = true
    }
    referrer_policy {
      referrer_policy = "strict-origin-when-cross-origin"
      override        = true
    }
  }

  custom_headers_config {
    # Prototype interne : jamais indexé par les moteurs de recherche.
    items {
      header   = "X-Robots-Tag"
      value    = "noindex, nofollow"
      override = true
    }
  }
}

data "aws_cloudfront_cache_policy" "optimise" {
  name = "Managed-CachingOptimized"
}

data "aws_cloudfront_cache_policy" "desactive" {
  name = "Managed-CachingDisabled"
}

data "aws_cloudfront_origin_request_policy" "tout_sauf_hote" {
  name = "Managed-AllViewerExceptHostHeader"
}

resource "aws_cloudfront_distribution" "site" {
  enabled             = true
  is_ipv6_enabled     = true
  http_version        = "http2and3"
  comment             = "PoC bdc.ca agentique"
  aliases             = [var.domaine, local.www]
  price_class         = "PriceClass_100"
  web_acl_id          = aws_wafv2_web_acl.site.arn
  default_root_object = "index.html"

  origin {
    origin_id                = "s3-site"
    domain_name              = aws_s3_bucket.site.bucket_regional_domain_name
    origin_access_control_id = aws_cloudfront_origin_access_control.site.id
  }

  origin {
    origin_id   = "api-formulaires"
    domain_name = replace(aws_apigatewayv2_api.formulaires.api_endpoint, "https://", "")
    custom_origin_config {
      http_port              = 80
      https_port             = 443
      origin_protocol_policy = "https-only"
      origin_ssl_protocols   = ["TLSv1.2"]
    }
  }

  default_cache_behavior {
    target_origin_id           = "s3-site"
    viewer_protocol_policy     = "redirect-to-https"
    allowed_methods            = ["GET", "HEAD"]
    cached_methods             = ["GET", "HEAD"]
    compress                   = true
    cache_policy_id            = data.aws_cloudfront_cache_policy.optimise.id
    origin_request_policy_id   = aws_cloudfront_origin_request_policy.geo.id
    response_headers_policy_id = aws_cloudfront_response_headers_policy.securite.id

    function_association {
      event_type   = "viewer-request"
      function_arn = aws_cloudfront_function.entree.arn
    }
  }

  ordered_cache_behavior {
    path_pattern               = "/api/*"
    target_origin_id           = "api-formulaires"
    viewer_protocol_policy     = "https-only"
    allowed_methods            = ["GET", "HEAD", "OPTIONS", "PUT", "POST", "PATCH", "DELETE"]
    cached_methods             = ["GET", "HEAD"]
    cache_policy_id            = data.aws_cloudfront_cache_policy.desactive.id
    origin_request_policy_id   = data.aws_cloudfront_origin_request_policy.tout_sauf_hote.id
    response_headers_policy_id = aws_cloudfront_response_headers_policy.securite.id

    function_association {
      event_type   = "viewer-request"
      function_arn = aws_cloudfront_function.entree.arn
    }
  }

  custom_error_response {
    error_code         = 403
    response_code      = 404
    response_page_path = "/404.html"
  }

  restrictions {
    geo_restriction {
      restriction_type = "none"
    }
  }

  viewer_certificate {
    acm_certificate_arn      = aws_acm_certificate_validation.site.certificate_arn
    ssl_support_method       = "sni-only"
    minimum_protocol_version = "TLSv1.2_2021"
  }
}
