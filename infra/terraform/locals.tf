locals {
  nom = var.projet
  www = "www.${var.domaine}"
  etiquettes = {
    projet      = "poc-dxp-bdc"
    gere-par    = "terraform"
    environment = "poc"
  }
}

data "aws_caller_identity" "courant" {}
