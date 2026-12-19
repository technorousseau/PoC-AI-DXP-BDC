# Assistant du site : bulle « Une question? » sur chaque page. Répond aux visiteurs avec le
# contenu publié (assistant/corpus.json, écrit au build dans le compartiment du site), à l'aide
# de Claude. Voir docs/adr/0019-assistant-du-site.md et docs/runbooks/configurer-assistant.md.
# Le code de la fonction dépend du SDK Anthropic : le workflow Infrastructure lance
# « npm ci » dans infra/lambda/assistant avant Terraform.

# Clé API Anthropic propre à l'assistant (suivi des coûts séparé de Ti-Joe). Terraform crée le
# paramètre vide; Martin colle la vraie clé dans la console AWS. Jamais dans Git.
resource "aws_ssm_parameter" "cle_anthropic_assistant" {
  name        = "/${local.nom}/assistant/cle-anthropic"
  description = "Clé API Anthropic de l'assistant du site (console Claude, limite de dépenses mensuelle)"
  type        = "SecureString"
  value       = "a-remplacer-dans-la-console"
  lifecycle {
    ignore_changes = [value]
  }
}

# Compteurs quotidiens (par visiteur, IP hachée, et global). Effacés automatiquement après 2 jours.
resource "aws_dynamodb_table" "quotas_assistant" {
  name         = "${local.nom}-quotas-assistant"
  billing_mode = "PAY_PER_REQUEST"
  hash_key     = "cle"

  attribute {
    name = "cle"
    type = "S"
  }

  ttl {
    attribute_name = "expire"
    enabled        = true
  }
}

data "archive_file" "assistant" {
  type        = "zip"
  source_dir  = "${path.module}/../lambda/assistant"
  output_path = "${path.module}/.build/assistant.zip"
  excludes    = ["test.mjs", "test-conseiller.mjs", "package-lock.json", ".gitignore"]
}

resource "aws_iam_role" "assistant" {
  name               = "${local.nom}-assistant"
  assume_role_policy = data.aws_iam_policy_document.lambda_confiance.json
}

resource "aws_iam_role_policy_attachment" "assistant_journaux" {
  role       = aws_iam_role.assistant.name
  policy_arn = "arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole"
}

data "aws_iam_policy_document" "assistant" {
  statement {
    actions   = ["dynamodb:UpdateItem"]
    resources = [aws_dynamodb_table.quotas_assistant.arn]
  }
  statement {
    actions   = ["ssm:GetParameter"]
    resources = [aws_ssm_parameter.cle_anthropic_assistant.arn]
  }
  statement {
    actions   = ["s3:GetObject"]
    resources = ["${aws_s3_bucket.site.arn}/assistant/corpus.json"]
  }
}

resource "aws_iam_role_policy" "assistant" {
  role   = aws_iam_role.assistant.id
  policy = data.aws_iam_policy_document.assistant.json
}

resource "aws_cloudwatch_log_group" "assistant" {
  name              = "/aws/lambda/${local.nom}-assistant"
  retention_in_days = 30
}

resource "aws_lambda_function" "assistant" {
  function_name    = "${local.nom}-assistant"
  role             = aws_iam_role.assistant.arn
  runtime          = "nodejs22.x"
  architectures    = ["arm64"]
  handler          = "index.handler"
  memory_size      = 512
  timeout          = 29 # limite d'API Gateway : 30 s
  filename         = data.archive_file.assistant.output_path
  source_code_hash = data.archive_file.assistant.output_base64sha256
  # Plafonne les appels simultanés à Claude (et donc les coûts en cas d'abus).
  reserved_concurrent_executions = var.assistant_concurrence

  environment {
    variables = {
      TABLE          = aws_dynamodb_table.quotas_assistant.name
      SITE_BUCKET    = aws_s3_bucket.site.id
      PARAM_CLE      = aws_ssm_parameter.cle_anthropic_assistant.name
      QUOTA_VISITEUR = tostring(var.quota_assistant_visiteur)
      QUOTA_GLOBAL   = tostring(var.quota_assistant_global)
      DOMAINE        = var.domaine
    }
  }

  depends_on = [aws_cloudwatch_log_group.assistant]
}

resource "aws_apigatewayv2_integration" "assistant" {
  api_id                 = aws_apigatewayv2_api.formulaires.id
  integration_type       = "AWS_PROXY"
  integration_uri        = aws_lambda_function.assistant.invoke_arn
  payload_format_version = "2.0"
  timeout_milliseconds   = 30000
}

resource "aws_apigatewayv2_route" "assistant" {
  api_id    = aws_apigatewayv2_api.formulaires.id
  route_key = "POST /api/assistant"
  target    = "integrations/${aws_apigatewayv2_integration.assistant.id}"
}

# Heures d'ouverture du clavardage avec un conseiller (ADR 0034) : même fonction, lecture seule,
# sans appel à Claude. La région vient des en-têtes de géolocalisation de CloudFront.
resource "aws_apigatewayv2_route" "conseiller" {
  api_id    = aws_apigatewayv2_api.formulaires.id
  route_key = "GET /api/conseiller"
  target    = "integrations/${aws_apigatewayv2_integration.assistant.id}"
}

resource "aws_lambda_permission" "assistant" {
  statement_id  = "AutoriserApiGateway"
  action        = "lambda:InvokeFunction"
  function_name = aws_lambda_function.assistant.function_name
  principal     = "apigateway.amazonaws.com"
  source_arn    = "${aws_apigatewayv2_api.formulaires.execution_arn}/*/*"
}
