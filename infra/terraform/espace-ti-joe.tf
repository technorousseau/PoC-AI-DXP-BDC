# Espace Ti-Joe : comptes personnels des personnes autorisées à publier ou approuver.
# Le mot de passe partagé du site donne la lecture; un compte Cognito est requis pour
# demander une publication (groupe « publieurs ») ou l'approuver (groupe « approbateurs »).
# L'API de clavardage (Lambda -> Claude Managed Agents) sera ajoutée à une étape suivante.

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
  callback_urls                        = ["https://${local.www}/ti-joe/"]
  logout_urls                          = ["https://${local.www}/ti-joe/"]
  explicit_auth_flows                  = ["ALLOW_REFRESH_TOKEN_AUTH", "ALLOW_USER_SRP_AUTH"]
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
