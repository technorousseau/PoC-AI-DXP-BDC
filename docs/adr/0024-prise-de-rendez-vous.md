# 0024. Prise de rendez-vous avec un directeur de comptes

- Statut : Accepté
- Date : 2026-12-08
- Décideur : Martin (campagne aluminium de la région de Québec : « la possibilité de prendre
  rv avec le directeur de comptes »)

## Contexte
Une page de campagne recueille déjà des contacts (module `formulaire`, relayé à HubSpot,
ADR 0007). Martin veut aussi que le visiteur puisse réserver directement une rencontre avec
un directeur de comptes. Sur bdc.ca, la prise de rendez-vous passe par des outils d'entreprise
auxquels le PoC n'a pas accès.

## Décision
- **Outil : HubSpot Meetings, gratuit.** Le compte HubSpot gratuit du PoC permet une page de
  réservation « One-on-One » (un seul lien, avec la marque HubSpot). Le rendez-vous se crée
  dans le calendrier relié et le contact arrive dans le même CRM que les formulaires.
- **Module `rendez-vous`** (`site/src/components/modules/RendezVous.astro`) : titre, texte,
  durée, 1 à 4 points, `campagne` (la même que le formulaire de la page) et `url` facultative
  (lien `https://meetings….hubspot.com/…`, validé au build).
- **Lien ouvert dans un nouvel onglet, sans script intégré.** Le calendrier intégré de HubSpot
  (iframe + script) dépose ses propres témoins : il faudrait l'ajouter au bandeau de
  consentement (Loi 25) et le charger seulement après accord. Un simple lien ne charge rien de
  HubSpot sur notre site : rien à changer au consentement, page plus légère.
- **Repli sans lien** : tant que `url` est absent, le bouton « Demander un rendez-vous » mène au
  formulaire de la campagne et pré-remplit le message (« Je souhaite prendre rendez-vous avec un
  directeur de comptes. »). La demande arrive dans HubSpot avec `campagne_poc`.
- **Mesure** : chaque clic pousse l'événement GA4 `rendez_vous_clic` (`campagne`, `mode` =
  `calendrier` ou `formulaire`), seulement si la mesure d'audience est acceptée.

## Conséquences
- Un seul lien de réservation avec le compte gratuit : toutes les campagnes mènent au même
  calendrier (celui de la personne qui a créé le lien). Plusieurs directeurs de comptes ou une
  répartition « à tour de rôle » demandent une licence Sales Hub payante.
- Le visiteur quitte le site pour réserver (nouvel onglet annoncé aux lecteurs d'écran).
- Aucun nom réel de directeur de comptes n'est publié : le module parle « d'un directeur ou
  d'une directrice de comptes » de l'équipe du centre.
- Mise en place : [Configurer HubSpot](../runbooks/configurer-hubspot.md#prise-de-rendez-vous-hubspot-meetings).
