# Formulaires : API Gateway HTTP -> Lambda -> DynamoDB, courriel de remerciement par SES.

resource "aws_dynamodb_table" "soumissions" {
  name         = "${local.nom}-soumissions"
  billing_mode = "PAY_PER_REQUEST"
  hash_key     = "pk"

  attribute {
    name = "pk"
    type = "S"
  }

  point_in_time_recovery {
    enabled = true
  }

  server_side_encryption {
    enabled = true
  }
}

data "archive_file" "formulaires" {
  type        = "zip"
  source_dir  = "${path.module}/../lambda/formulaires"
  output_path = "${path.module}/.build/formulaires.zip"
}

data "aws_iam_policy_document" "lambda_confiance" {
  statement {
    actions = ["sts:AssumeRole"]
    principals {
      type        = "Service"
      identifiers = ["lambda.amazonaws.com"]
    }
  }
}

resource "aws_iam_role" "formulaires" {
  name               = "${local.nom}-formulaires"
  assume_role_policy = data.aws_iam_policy_document.lambda_confiance.json
}

resource "aws_iam_role_policy_attachment" "formulaires_journaux" {
  role       = aws_iam_role.formulaires.name
  policy_arn = "arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole"
}

data "aws_iam_policy_document" "formulaires" {
  statement {
    actions   = ["dynamodb:PutItem"]
    resources = [aws_dynamodb_table.soumissions.arn]
  }
  statement {
    actions   = ["ses:SendEmail"]
    resources = ["*"]
    condition {
      test     = "StringEquals"
      variable = "ses:FromAddress"
      values   = ["ne-pas-repondre@${var.domaine}"]
    }
  }
}

resource "aws_iam_role_policy" "formulaires" {
  role   = aws_iam_role.formulaires.id
  policy = data.aws_iam_policy_document.formulaires.json
}

resource "aws_cloudwatch_log_group" "formulaires" {
  name              = "/aws/lambda/${local.nom}-formulaires"
  retention_in_days = 30
}

resource "aws_lambda_function" "formulaires" {
  function_name    = "${local.nom}-formulaires"
  role             = aws_iam_role.formulaires.arn
  runtime          = "nodejs22.x"
  architectures    = ["arm64"]
  handler          = "index.handler"
  memory_size      = 256
  timeout          = 10
  filename         = data.archive_file.formulaires.output_path
  source_code_hash = data.archive_file.formulaires.output_base64sha256

  environment {
    variables = {
      TABLE               = aws_dynamodb_table.soumissions.name
      EXPEDITEUR          = "ne-pas-repondre@${var.domaine}"
      SITE_URL            = "https://www.${var.domaine}"
      HUBSPOT_PORTAIL     = var.hubspot_portail
      HUBSPOT_FORMULAIRES = jsonencode(var.hubspot_formulaires)
      HUBSPOT_API_HOTE    = var.hubspot_api_hote
    }
  }

  depends_on = [aws_cloudwatch_log_group.formulaires]
}

resource "aws_apigatewayv2_api" "formulaires" {
  name          = "${local.nom}-formulaires"
  protocol_type = "HTTP"
}

resource "aws_apigatewayv2_integration" "formulaires" {
  api_id                 = aws_apigatewayv2_api.formulaires.id
  integration_type       = "AWS_PROXY"
  integration_uri        = aws_lambda_function.formulaires.invoke_arn
  payload_format_version = "2.0"
}

resource "aws_apigatewayv2_route" "formulaires" {
  api_id    = aws_apigatewayv2_api.formulaires.id
  route_key = "POST /api/formulaires/{type}"
  target    = "integrations/${aws_apigatewayv2_integration.formulaires.id}"
}

resource "aws_apigatewayv2_stage" "defaut" {
  api_id      = aws_apigatewayv2_api.formulaires.id
  name        = "$default"
  auto_deploy = true

  default_route_settings {
    throttling_burst_limit = 20
    throttling_rate_limit  = 10
  }
}

resource "aws_lambda_permission" "api" {
  statement_id  = "AutoriserApiGateway"
  action        = "lambda:InvokeFunction"
  function_name = aws_lambda_function.formulaires.function_name
  principal     = "apigateway.amazonaws.com"
  source_arn    = "${aws_apigatewayv2_api.formulaires.execution_arn}/*/*"
}

# SES : domaine vérifié avec DKIM, SPF et DMARC.
# La sortie du « bac à sable » SES se demande à AWS (voir docs/runbooks).
resource "aws_sesv2_email_identity" "domaine" {
  email_identity = var.domaine
}

resource "aws_route53_record" "dkim" {
  count   = 3
  zone_id = aws_route53_zone.principale.zone_id
  name    = "${aws_sesv2_email_identity.domaine.dkim_signing_attributes[0].tokens[count.index]}._domainkey.${var.domaine}"
  type    = "CNAME"
  ttl     = 600
  records = ["${aws_sesv2_email_identity.domaine.dkim_signing_attributes[0].tokens[count.index]}.dkim.amazonses.com"]
}

resource "aws_route53_record" "spf" {
  zone_id = aws_route53_zone.principale.zone_id
  name    = var.domaine
  type    = "TXT"
  ttl     = 600
  records = ["v=spf1 include:amazonses.com -all"]
}

resource "aws_route53_record" "dmarc" {
  zone_id = aws_route53_zone.principale.zone_id
  name    = "_dmarc.${var.domaine}"
  type    = "TXT"
  ttl     = 600
  records = ["v=DMARC1; p=quarantine; rua=mailto:${var.courriel_alertes}"]
}
