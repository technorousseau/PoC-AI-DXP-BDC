# Pare-feu applicatif devant CloudFront (doit être créé en us-east-1).
resource "aws_wafv2_web_acl" "site" {
  provider = aws.us_east_1
  name     = "${local.nom}-site"
  scope    = "CLOUDFRONT"

  default_action {
    allow {}
  }

  rule {
    name     = "regles-communes-aws"
    priority = 1
    override_action {
      none {}
    }
    statement {
      managed_rule_group_statement {
        vendor_name = "AWS"
        name        = "AWSManagedRulesCommonRuleSet"
      }
    }
    visibility_config {
      cloudwatch_metrics_enabled = true
      metric_name                = "regles-communes"
      sampled_requests_enabled   = true
    }
  }

  rule {
    name     = "limite-debit"
    priority = 2
    action {
      block {}
    }
    statement {
      rate_based_statement {
        limit              = 1000
        aggregate_key_type = "IP"
      }
    }
    visibility_config {
      cloudwatch_metrics_enabled = true
      metric_name                = "limite-debit"
      sampled_requests_enabled   = true
    }
  }

  visibility_config {
    cloudwatch_metrics_enabled = true
    metric_name                = "${local.nom}-site"
    sampled_requests_enabled   = true
  }
}
