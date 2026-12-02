# Budget et alertes : aucune surprise sur la facture.

resource "aws_budgets_budget" "mensuel" {
  name         = "${local.nom}-mensuel"
  budget_type  = "COST"
  limit_amount = tostring(var.budget_mensuel_usd)
  limit_unit   = "USD"
  time_unit    = "MONTHLY"

  notification {
    comparison_operator        = "GREATER_THAN"
    threshold                  = 80
    threshold_type             = "PERCENTAGE"
    notification_type          = "ACTUAL"
    subscriber_email_addresses = [var.courriel_alertes]
  }

  notification {
    comparison_operator        = "GREATER_THAN"
    threshold                  = 100
    threshold_type             = "PERCENTAGE"
    notification_type          = "FORECASTED"
    subscriber_email_addresses = [var.courriel_alertes]
  }
}

resource "aws_sns_topic" "alertes" {
  name = "${local.nom}-alertes"
}

resource "aws_sns_topic_subscription" "alertes" {
  topic_arn = aws_sns_topic.alertes.arn
  protocol  = "email"
  endpoint  = var.courriel_alertes
}

resource "aws_cloudwatch_metric_alarm" "erreurs_formulaires" {
  alarm_name          = "${local.nom}-erreurs-formulaires"
  alarm_description   = "La Lambda des formulaires échoue"
  namespace           = "AWS/Lambda"
  metric_name         = "Errors"
  dimensions          = { FunctionName = aws_lambda_function.formulaires.function_name }
  statistic           = "Sum"
  period              = 300
  evaluation_periods  = 1
  threshold           = 1
  comparison_operator = "GreaterThanOrEqualToThreshold"
  treat_missing_data  = "notBreaching"
  alarm_actions       = [aws_sns_topic.alertes.arn]
}

# Les métriques CloudFront sont publiées en us-east-1.
resource "aws_sns_topic" "alertes_us_east_1" {
  provider = aws.us_east_1
  name     = "${local.nom}-alertes"
}

resource "aws_sns_topic_subscription" "alertes_us_east_1" {
  provider  = aws.us_east_1
  topic_arn = aws_sns_topic.alertes_us_east_1.arn
  protocol  = "email"
  endpoint  = var.courriel_alertes
}

resource "aws_cloudwatch_metric_alarm" "erreurs_5xx" {
  provider            = aws.us_east_1
  alarm_name          = "${local.nom}-erreurs-5xx"
  alarm_description   = "Plus de 5 % d'erreurs 5xx sur le site"
  namespace           = "AWS/CloudFront"
  metric_name         = "5xxErrorRate"
  dimensions          = { DistributionId = aws_cloudfront_distribution.site.id, Region = "Global" }
  statistic           = "Average"
  period              = 300
  evaluation_periods  = 2
  threshold           = 5
  comparison_operator = "GreaterThanThreshold"
  treat_missing_data  = "notBreaching"
  alarm_actions       = [aws_sns_topic.alertes_us_east_1.arn]
}
