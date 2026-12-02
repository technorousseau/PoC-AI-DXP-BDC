# Publication depuis GitHub Actions par OIDC : aucune clé AWS stockée dans GitHub.
# Seul l'environnement « production » du dépôt peut prendre ce rôle.

# Le fournisseur OIDC GitHub est créé à la main une seule fois (il sert aussi au rôle
# « pocbdc-terraform-github » qui applique ce Terraform). On le lit ici.
data "aws_iam_openid_connect_provider" "github" {
  url = "https://token.actions.githubusercontent.com"
}

data "aws_iam_policy_document" "github_confiance" {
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
      values   = ["repo:${var.sujet_oidc_depot}:environment:production"]
    }
  }
}

resource "aws_iam_role" "publication" {
  name               = "${local.nom}-publication-github"
  assume_role_policy = data.aws_iam_policy_document.github_confiance.json
}

data "aws_iam_policy_document" "publication" {
  statement {
    actions   = ["s3:ListBucket"]
    resources = [aws_s3_bucket.site.arn]
  }
  statement {
    actions   = ["s3:PutObject", "s3:DeleteObject", "s3:GetObject"]
    resources = ["${aws_s3_bucket.site.arn}/*"]
  }
  statement {
    actions   = ["cloudfront:CreateInvalidation"]
    resources = [aws_cloudfront_distribution.site.arn]
  }
}

resource "aws_iam_role_policy" "publication" {
  role   = aws_iam_role.publication.id
  policy = data.aws_iam_policy_document.publication.json
}
