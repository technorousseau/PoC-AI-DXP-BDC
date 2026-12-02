locals {
  nom = var.projet
  www = "www.${var.domaine}"
  etiquettes = {
    projet      = "poc-dxp-bdc"
    gere-par    = "terraform"
    environment = "poc"
  }
}

# Centres pilotes : source unique dans site/src/data/centres/*.json (voir la compétence
# gerer-centre). Terraform en tire la liste des centres et la géolocalisation.
locals {
  dossier_centres = "${path.module}/../../site/src/data/centres"
  centres = {
    for f in fileset(local.dossier_centres, "*.json") :
    trimsuffix(f, ".json") => jsondecode(file("${local.dossier_centres}/${f}"))
  }
  centres_pilotes = sort(keys(local.centres))
  # « CA-BC » → centre, et « CA-ON:kitchener » → centre (clés du KeyValueStore).
  provinces_vers_centres = merge([
    for id, c in local.centres : { for p in try(c.geo.provinces, []) : p => id }
  ]...)
  villes_vers_centres = merge([
    for id, c in local.centres : { for v in try(c.geo.villes, []) : v => id }
  ]...)
}

data "aws_caller_identity" "courant" {}
