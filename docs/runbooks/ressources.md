# Section Ressources : publier, mesurer, faire évoluer

Décision : [ADR 0023](../adr/0023-section-ressources.md).

## Ajouter une ressource

**Par Notion** (rédacteurs) : base Contenus, modèle **Nouvelle ressource**, une page FR et
une page EN avec la même clé de traduction, Type de ressource et Sujet remplis, puis
**Approuvé**. Ti-Joe ouvre la PR à la vérification horaire.

**Par l'Espace Ti-Joe ou `@ti-joe`** : « Ajoute une ressource de type article sur la gestion
des stocks, sujet Opérations, inspirée de <URL bdc.ca> ». Ti-Joe réécrit le texte dans ses
mots, sans copier.

**À la main** : `site/src/content/pages/fr/ressources/<adresse>/index.md` et
`site/src/content/pages/en/resources/<address>/index.md`, par exemple :

```yaml
---
titre: Gérer vos flux de trésorerie
description: 160 caractères au plus.
langue: fr
cleTraduction: ressource-gerer-tresorerie
chemin: ressources/gerer-flux-tresorerie
gabarit: ressource
ressource:
  type: article            # article, guide, modele, outil, webinaire
  sujet: finances          # voir site/src/data/ressources.json
  resume: Affiché sur la carte et sous le titre (20 à 220 caractères).
  miseAJour: 2026-12-03
  image: bureau-conseil    # facultatif, Médiathèque
  fichier:                 # modèle ou guide
    url: /fichiers/ressources/<nom>-fr.pdf
    pages: 2
  inspiration: https://www.bdc.ca/...   # facultatif, non affiché
modules:
  - type: contenu
  - type: appel-action
    titre: Un projet à financer?
    bouton: { libelle: Explorer nos solutions, url: "https://www.bdc.ca/fr/financement" }
  - type: avis
---
Corps de l'article en Markdown, intertitres `##`.
```

- **Modèle** : le PDF va dans `site/public/fichiers/ressources/`; le bouton Télécharger
  s'affiche dans l'en-tête.
- **Guide** : ajoutez un module `formulaire` avec `campagne: ressource-<clé>` et
  `telechargement: { libelle: …, url: /fichiers/ressources/… }`. Le lien apparaît après
  l'envoi; le contact arrive dans HubSpot avec `campagne_poc = ressource-<clé>`.
- **Outil** : module `calculatrice-pret` (seul outil pour l'instant).
- **Nouveau sujet ou type** : ajoutez-le dans `site/src/data/ressources.json` et dans les
  options des propriétés Notion **Sujet** ou **Type de ressource** (sans virgule).

## Mesure dans GA4 (à faire une fois dans GTM)

Le site pousse ces événements dans la couche de données, seulement après le consentement :

| Événement | Quand | Paramètres |
|---|---|---|
| `ressource_lue` | la fin du texte devient visible | `ressource`, `type_ressource`, `sujet`, `secondes` |
| `ressource_telechargee` | clic sur un PDF | `ressource`, `type_ressource`, `sujet`, `fichier` |
| `ressource_inscription` | formulaire envoyé depuis une ressource | `ressource`, `type_ressource`, `sujet`, `type_formulaire` |
| `ressource_avis` | Oui ou Non à « Cette ressource vous a-t-elle aidé? » | `ressource`, `reponse` |
| `ressource_filtre` | filtre utilisé sur l'accueil | `sujet`, `type_ressource` |
| `ressource_outil_utilise` | calcul lancé dans un outil | `outil` |

Dans GTM (conteneur GTM-NJNQQWKJ) :

1. **Variables** › Nouvelle › Variable de couche de données : `ressource`, `type_ressource`,
   `sujet`, `fichier`, `reponse`, `secondes`, `outil`, `type_formulaire` (une par nom).
2. **Déclencheurs** › Nouveau › Événement personnalisé, nom d'événement `^ressource_`,
   cocher **Utiliser la correspondance avec une expression régulière**.
3. **Balises** › Nouvelle › Google Analytics : Événement GA4, ID G-FWBFQN35ZS, nom
   d'événement `{{Event}}`, paramètres = les variables de l'étape 1; déclencheur de l'étape 2.
4. **Envoyer** puis **Publier**. Vérifiez dans GA4 › Rapports › Temps réel.

Pour voir les paramètres dans les rapports, déclarez-les dans GA4 › Administration ›
Définitions personnalisées (dimensions de portée « Événement »).

## Sondage Formbricks après un « Non » (facultatif)

Dans Formbricks : Actions › Ajouter une action › **Action de code**, clé
`ressource-avis-non`. Créez un sondage court (« Que manquait-il? ») déclenché par cette
action, en FR et en EN. Voir aussi [sondages-formbricks.md](sondages-formbricks.md).
