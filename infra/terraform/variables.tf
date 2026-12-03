variable "region" {
  description = "Région AWS principale (données au Canada)."
  type        = string
  default     = "ca-central-1"
}

variable "projet" {
  description = "Préfixe des noms de ressources."
  type        = string
  default     = "pocbdc"
}

variable "domaine" {
  description = "Domaine du PoC."
  type        = string
  default     = "pocbdc.info"
}

variable "depot_github" {
  description = "Dépôt autorisé à publier (propriétaire/nom)."
  type        = string
  default     = "technorousseau/PoC-AI-DXP-BDC"
}

variable "sujet_oidc_depot" {
  description = "Identité du dépôt dans le « sub » des jetons OIDC GitHub (format avec identifiants immuables : propriétaire@id/dépôt@id)."
  type        = string
  default     = "technorousseau@530059/PoC-AI-DXP-BDC@1085177100"
}

variable "courriel_alertes" {
  description = "Adresse qui reçoit les alertes de budget et de surveillance."
  type        = string
}

variable "budget_mensuel_usd" {
  description = "Budget mensuel AWS; alertes à 80 % (réel) et 100 % (prévu)."
  type        = number
  default     = 20
}

variable "identifiants_site" {
  description = "Accès de démonstration au site, au format utilisateur:motdepasse. Stocké dans CloudFront KeyValueStore."
  type        = string
  sensitive   = true
}

variable "pages_regionales" {
  description = "Chemins publics qui ont une variante par centre."
  type        = list(string)
  default     = ["/fr/a-propos/", "/en/about/"]
}

# HubSpot (ADR 0007) : identifiants publics, pas des secrets (ils figurent dans tout
# formulaire HubSpot intégré à une page). Formulaire vide = relais désactivé.
variable "hubspot_portail" {
  description = "Hub ID du compte HubSpot"
  type        = string
  default     = "343968409"
}

variable "hubspot_formulaires" {
  description = "ID (GUID) du formulaire HubSpot par type de formulaire du site (infolettre, demande, campagne)"
  type        = map(string)
  default = {
    infolettre = "ffa85ad8-d36b-4789-ba9a-2f8d213ce98d" # « Infolettre PoC »
    # campagne = "<GUID>" # « Campagne PoC » : à ajouter quand le formulaire HubSpot existe (docs/runbooks/configurer-hubspot.md)
  }
}

variable "hubspot_api_hote" {
  description = "Hôte de l'API de soumission de formulaires HubSpot (le compte est hébergé en na3)"
  type        = string
  default     = "api.hsforms.com"
}

variable "quota_ti_joe_personne" {
  description = "Demandes par personne et par jour dans l'Espace Ti-Joe (ADR 0013)."
  type        = number
  default     = 10
}

variable "quota_ti_joe_global" {
  description = "Demandes par jour, toutes personnes confondues, dans l'Espace Ti-Joe."
  type        = number
  default     = 30
}

variable "quota_assistant_visiteur" {
  description = "Questions par visiteur (IP hachée) et par jour à l'assistant du site (ADR 0019)."
  type        = number
  default     = 30
}

variable "quota_assistant_global" {
  description = "Questions par jour à l'assistant du site, tous visiteurs confondus (plafond de coûts)."
  type        = number
  default     = 400
}

variable "assistant_concurrence" {
  description = "Appels simultanés maximum de la fonction de l'assistant."
  type        = number
  default     = 5
}
