terraform {
  required_version = ">= 1.10"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.0"
    }
    archive = {
      source  = "hashicorp/archive"
      version = "~> 2.7"
    }
  }

  # État distant dans S3 (verrou natif S3). Valeurs dans backend.hcl
  # (voir backend.hcl.exemple et docs/runbooks/deployer-infrastructure.md).
  backend "s3" {}
}

provider "aws" {
  region = var.region
  default_tags {
    tags = local.etiquettes
  }
}

# CloudFront exige que son certificat ACM et son WAF soient en us-east-1.
provider "aws" {
  alias  = "us_east_1"
  region = "us-east-1"
  default_tags {
    tags = local.etiquettes
  }
}
