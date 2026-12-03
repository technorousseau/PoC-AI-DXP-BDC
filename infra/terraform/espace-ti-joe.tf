# Espace Ti-Joe : comptes personnels des personnes autorisées à publier ou approuver.
# Le mot de passe partagé du site donne la lecture; un compte Cognito est requis pour
# demander une publication (groupe « publieurs ») ou l'approuver (groupe « approbateurs »).
# Pages /fr/ti-joe/ et /en/ti-joe/ -> API /api/ti-joe/* (Lambda espace-ti-joe) -> ticket
# GitHub « @ti-joe » -> workflow Ti-Joe -> PR + aperçu -> « Approuver et publier ».
# Voir docs/adr/0012-agent-ti-joe.md et docs/runbooks/configurer-espace-ti-joe.md.

resource "aws_cognito_user_pool" "espace_ti_joe" {
  name                     = "${local.nom}-espace-ti-joe"
  username_attributes      = ["email"]
  auto_verified_attributes = ["email"]
  mfa_configuration        = "OPTIONAL"
  deletion_protection      = "ACTIVE"

  admin_create_user_config {
    allow_admin_create_user_only = true # Martin choisit qui a un compte
  }

  password_policy {
    minimum_length    = 12
    require_lowercase = true
    require_uppercase = true
    require_numbers   = true
    require_symbols   = false
  }

  software_token_mfa_configuration {
    enabled = true
  }

  account_recovery_setting {
    recovery_mechanism {
      name     = "verified_email"
      priority = 1
    }
  }
}

resource "aws_cognito_user_group" "publieurs" {
  user_pool_id = aws_cognito_user_pool.espace_ti_joe.id
  name         = "publieurs"
  description  = "Peuvent demander à Ti-Joe de préparer une publication"
}

resource "aws_cognito_user_group" "approbateurs" {
  user_pool_id = aws_cognito_user_pool.espace_ti_joe.id
  name         = "approbateurs"
  description  = "Peuvent approuver et publier"
}

resource "aws_cognito_user_pool_client" "espace_ti_joe" {
  name                                 = "espace-ti-joe"
  user_pool_id                         = aws_cognito_user_pool.espace_ti_joe.id
  generate_secret                      = false
  allowed_oauth_flows_user_pool_client = true
  allowed_oauth_flows                  = ["code"]
  allowed_oauth_scopes                 = ["openid", "email"]
  supported_identity_providers         = ["COGNITO"]
  callback_urls                        = local.pages_ti_joe
  logout_urls                          = local.pages_ti_joe
  explicit_auth_flows                  = ["ALLOW_REFRESH_TOKEN_AUTH", "ALLOW_USER_SRP_AUTH"]
  id_token_validity                    = 60 # minutes
  access_token_validity                = 60
  refresh_token_validity               = 1 # jour
  token_validity_units {
    id_token      = "minutes"
    access_token  = "minutes"
    refresh_token = "days"
  }
  prevent_user_existence_errors = "ENABLED"
}

locals {
  pages_ti_joe = ["https://${local.www}/fr/ti-joe/", "https://${local.www}/en/ti-joe/"]
}

# Page de connexion hébergée par Cognito (https://pocbdc-ti-joe.auth.ca-central-1.amazoncognito.com).
resource "aws_cognito_user_pool_domain" "espace_ti_joe" {
  domain                = "${local.nom}-ti-joe"
  user_pool_id          = aws_cognito_user_pool.espace_ti_joe.id
  managed_login_version = 1 # interface de connexion classique, sans image de marque à gérer
}

# Journal des demandes et quotas quotidiens par personne (ex. 10 demandes par jour).
resource "aws_dynamodb_table" "demandes_ti_joe" {
  name         = "${local.nom}-demandes-ti-joe"
  billing_mode = "PAY_PER_REQUEST"
  hash_key     = "utilisateur"
  range_key    = "horodatage"

  attribute {
    name = "utilisateur"
    type = "S"
  }
  attribute {
    name = "horodatage"
    type = "S"
  }

  point_in_time_recovery {
    enabled = true
  }
}

# Jeton GitHub (fin, limité à ce dépôt) avec lequel l'API crée les tickets, ouvre les PR
# et fusionne après approbation. Terraform crée le paramètre vide; Martin colle la vraie
# valeur dans la console AWS (Systems Manager > Parameter Store). Jamais dans Git.
resource "aws_ssm_parameter" "jeton_github_ti_joe" {
  name        = "/${local.nom}/espace-ti-joe/jeton-github"
  description = "Jeton GitHub de l'Espace Ti-Joe (issues, pull requests, contents sur le dépôt du PoC)"
  type        = "SecureString"
  value       = "a-remplacer-dans-la-console"
  lifecycle {
    ignore_changes = [value]
  }
}

data "archive_file" "espace_ti_joe" {
  type        = "zip"
  source_dir  = "${path.module}/../lambda/espace-ti-joe"
  output_path = "${path.module}/.build/espace-ti-joe.zip"
  excludes    = ["test.mjs", "suivi-exemple.md"]
}

resource "aws_iam_role" "espace_ti_joe" {
  name               = "${local.nom}-espace-ti-joe"
  assume_role_policy = data.aws_iam_policy_document.lambda_confiance.json
}

resource "aws_iam_role_policy_attachment" "espace_ti_joe_journaux" {
  role       = aws_iam_role.espace_ti_joe.name
  policy_arn = "arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole"
}

data "aws_iam_policy_document" "espace_ti_joe" {
  statement {
    actions   = ["dynamodb:PutItem", "dynamodb:Query", "dynamodb:Scan"]
    resources = [aws_dynamodb_table.demandes_ti_joe.arn]
  }
  statement {
    actions   = ["ssm:GetParameter"]
    resources = [aws_ssm_parameter.jeton_github_ti_joe.arn]
  }
}

resource "aws_iam_role_policy" "espace_ti_joe" {
  role   = aws_iam_role.espace_ti_joe.id
  policy = data.aws_iam_policy_document.espace_ti_joe.json
}

resource "aws_cloudwatch_log_group" "espace_ti_joe" {
  name              = "/aws/lambda/${local.nom}-espace-ti-joe"
  retention_in_days = 30
}

resource "aws_lambda_function" "espace_ti_joe" {
  function_name    = "${local.nom}-espace-ti-joe"
  role             = aws_iam_role.espace_ti_joe.arn
  runtime          = "nodejs22.x"
  architectures    = ["arm64"]
  handler          = "index.handler"
  memory_size      = 256
  timeout          = 20
  filename         = data.archive_file.espace_ti_joe.output_path
  source_code_hash = data.archive_file.espace_ti_joe.output_base64sha256

  environment {
    variables = {
      TABLE           = aws_dynamodb_table.demandes_ti_joe.name
      POOL_ID         = aws_cognito_user_pool.espace_ti_joe.id
      CLIENT_ID       = aws_cognito_user_pool_client.espace_ti_joe.id
      DEPOT           = var.depot_github
      PARAM_JETON     = aws_ssm_parameter.jeton_github_ti_joe.name
      DOMAINE         = var.domaine
      COGNITO_DOMAINE = "${aws_cognito_user_pool_domain.espace_ti_joe.domain}.auth.${var.region}.amazoncognito.com"
      QUOTA_PERSONNE  = tostring(var.quota_ti_joe_personne)
      QUOTA_GLOBAL    = tostring(var.quota_ti_joe_global)
    }
  }

  depends_on = [aws_cloudwatch_log_group.espace_ti_joe]
}

# Routes sur l'API HTTP existante (même origine /api/* derrière CloudFront).
resource "aws_apigatewayv2_integration" "espace_ti_joe" {
  api_id                 = aws_apigatewayv2_api.formulaires.id
  integration_type       = "AWS_PROXY"
  integration_uri        = aws_lambda_function.espace_ti_joe.invoke_arn
  payload_format_version = "2.0"
}

resource "aws_apigatewayv2_route" "espace_ti_joe" {
  for_each = toset([
    "GET /api/ti-joe/config",
    "GET /api/ti-joe/moi",
    "GET /api/ti-joe/demandes",
    "POST /api/ti-joe/demandes",
    "POST /api/ti-joe/demandes/{numero}/repondre",
    "POST /api/ti-joe/demandes/{numero}/approuver",
  ])
  api_id    = aws_apigatewayv2_api.formulaires.id
  route_key = each.value
  target    = "integrations/${aws_apigatewayv2_integration.espace_ti_joe.id}"
}

resource "aws_lambda_permission" "espace_ti_joe" {
  statement_id  = "AutoriserApiGateway"
  action        = "lambda:InvokeFunction"
  function_name = aws_lambda_function.espace_ti_joe.function_name
  principal     = "apigateway.amazonaws.com"
  source_arn    = "${aws_apigatewayv2_api.formulaires.execution_arn}/*/*"
}
