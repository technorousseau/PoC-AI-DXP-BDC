# 0015. Centres pilotes et géolocalisation par ville

- Statut : Accepté
- Date : 2026-12-02
- Décideur : Martin (choix des centres); Claude (mise en œuvre)

## Contexte
Martin a choisi 4 centres pilotes : Burnaby (C.-B.), Kitchener-Waterloo, Mississauga et
Vaughan (Ontario). Trois sont dans la même province : la géolocalisation par province
de l'[ADR 0014](0014-personnalisation-cdn.md) ne suffit pas à les départager.

## Décision
- **Géolocalisation par ville d'abord, puis par province.** La fonction CloudFront lit
  l'en-tête `CloudFront-Viewer-City` et cherche la clé `ville:<pays>-<région>:<ville>`
  (ex. `ville:CA-ON:kitchener`), puis `geo:<pays>-<région>` (ex. `geo:CA-BC`). Sans
  correspondance : version nationale (ex. Toronto, Québec).
- **Une seule source de vérité : les fiches `site/src/data/centres/*.json`.** Chaque fiche
  déclare ses provinces et ses villes (`geo`). Terraform lit ces fiches pour remplir le
  KeyValueStore; les variables `centres_pilotes` et `regions_vers_centres` sont retirées.
  Ajouter un centre = une fiche JSON dans une PR, puis **Infrastructure** > **appliquer**.
- **Choix du visiteur.** Le bloc régional propose les centres pilotes (boutons) et, sur
  une variante, « Voir la version nationale ». Le choix pose le témoin nécessaire
  `bdc_centre` (valeur d'un centre ou `national`), prioritaire sur la géolocalisation.
- **Angle éditorial.** Le bloc parle d'un défi ou d'une occasion d'affaires (repris de la
  campagne de considération « Whatever comes next for your business »,
  bdc.ca/en/solutions/business-goals) plutôt que du seul prêt.

## Conséquences
- La géolocalisation par IP à l'échelle de la ville est approximative (réseaux mobiles,
  RPV) : le choix explicite reste toujours possible et prioritaire.
- Les villes associées à chaque centre ont été proposées par Claude (bdc.ca ne publie pas
  de territoire par centre) : à valider par chaque responsable de centre.
- Téléphone affiché : 1-888-463-6232 (« T » sur les pages des centres, centre de solutions
  d'affaires BDC). Le numéro local marqué « F » sur bdc.ca est vraisemblablement un
  télécopieur et n'est pas affiché.
- Pas de photo des responsables : un avatar illustré style BD (`bcm.avatar` : `homme`,
  `femme` ou `neutre`, fichiers SVG dans `site/src/assets/avatars/`), tant que les droits
  d'utilisation et le consentement des personnes ne sont pas confirmés. Le choix de
  l'avatar est fait par un humain, jamais déduit du nom; `neutre` par défaut.

## Alternatives écartées
- Code postal (`CloudFront-Viewer-Postal-Code`) : plus fin, mais la liste de codes par
  centre serait longue et aussi approximative par IP.
- Rattacher toute l'Ontario à un seul centre : faux pour deux des trois centres.

## Addenda (2026-12-04) : centre de Montréal pour tester la géolocalisation
Martin a demandé un 5e centre, Montréal (Place Ville Marie, adresse et téléphone publics de
bdc.ca), pour vérifier la géolocalisation par IP depuis le Québec. Seul centre de sa
province, il est aussi associé à `geo:CA-QC` : tout visiteur situé au Québec voit donc la
variante Montréal (Montréal, Laval, Longueuil, Brossard et Beloeil sont aussi déclarées par
ville). Le nom et le titre du responsable sont ceux fournis par Martin pour l'essai. Après
la fusion : **Infrastructure** > **appliquer**.

## Addenda (2026-12-04) : centre de Québec
Martin a demandé un 6e centre, Québec (1035, avenue Wilfrid-Pelletier, bureau 300, adresse
publique de bdc.ca; numéro sans frais du Centre de solutions aux entreprises, comme pour
Montréal). Il n'est associé qu'à des villes (Québec, Lévis, Sainte-Foy, Charlesbourg,
Beauport, L'Ancienne-Lorette, Saint-Augustin-de-Desmaures) : la clé de ville prime sur
`geo:CA-QC`, donc un visiteur de la région de Québec voit la variante Québec et le reste de
la province garde Montréal. Le nom et le titre du responsable sont ceux fournis par Martin
pour l'essai; avatar neutre en attendant son choix. Après la fusion : **Infrastructure** >
**appliquer**.

## Addenda (2026-12-17) : centre de Medicine Hat
Martin a demandé un 7e centre, Medicine Hat (556, 4e Rue Sud-Est, bureau 202, adresse
publique de bdc.ca; numéro sans frais du Centre de solutions aux entreprises, comme pour les
autres centres). Seul centre pilote de l'Alberta, il est associé à `geo:CA-AB` (comme Burnaby
pour la Colombie-Britannique) : tout visiteur situé en Alberta voit la variante Medicine Hat.
Medicine Hat et Redcliff sont aussi déclarées par ville, pour le jour où un autre centre
albertain s'ajouterait. Le nom de la responsable (« Madison Matchell ») est celui fourni par
Martin; bdc.ca ne nomme personne sur la page du centre. Avatar neutre en attendant le choix de
Martin. Après la fusion : **Infrastructure** > **appliquer**.
