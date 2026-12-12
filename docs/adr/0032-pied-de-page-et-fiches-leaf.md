# 0032. Pied de page de bdc.ca et fiches LEAF des cartes, alertes, notifications et témoignages

- Statut : Accepté
- Date : 2026-12-12
- Décideur : Martin (demande du 12 décembre 2026 : « mimiquer le pied de page du site bdc.ca »,
  avec les fiches internes LEAF « Cards », « Alerts », « Notifications » et « Testimonial »)

## Contexte
Le pied de page du PoC listait toutes les pages du site. Celui de bdc.ca est organisé en
colonnes, avec une inscription à l'infolettre et une barre légale. Martin a aussi fourni
4 fiches internes LEAF (photos d'écran). Elles ne sont pas copiées ici : seules les règles utiles
au PoC sont reformulées, comme pour le héros ([ADR 0030](0030-heros-leaf.md)) et l'accordéon
([ADR 0031](0031-accordeon-leaf.md)).

## Décision

### Pied de page
- Calqué sur les captures de bdc.ca fournies par Martin le 12 décembre 2026 : fond bleu nuit,
  4 colonnes « Entrepreneur.es et partenaires », « Liens rapides », « Nous joindre » (écrire,
  numéro sans frais, centre d'affaires) et « S'inscrire »; puis le slogan en très grand avec le
  symbole BDC du kit, le mot « Canada » et les liens légaux. Sur mobile, les 2 premières colonnes
  restent côte à côte et le bouton « M'abonner » prend toute la largeur.
- Le contenu vit dans `site/src/data/pied.json` (FR et EN). Les liens vers des pages que le PoC
  possède (prêt aux petites entreprises, fusion BDC-EDC, À propos) restent dans le PoC; les autres
  mènent à bdc.ca.
- « M'abonner » déplie un formulaire d'infolettre (courriel et case de consentement obligatoire)
  qui passe par la même API que le module `infolettre` (ADR 0007). Sans JavaScript, le formulaire
  reste visible.
- Différences voulues : le mot « Canada » est en texte (le PoC n'a pas le mot-symbole officiel),
  pas de mention reCAPTCHA (le PoC ne l'utilise pas). Les liens propres au PoC (Espace Ti-Joe,
  Santé du site, Paramètres des témoins) et la mention « prototype non officiel » sont tout en bas.

### Cartes (`cartes`, `tuiles`)
- Une carte = un sujet, une action. Quand elle a un lien, toute la carte est un lien natif :
  le titre (court) est le nom accessible, le libellé et la flèche du bas sont décoratifs, et le
  focus clavier encadre toute la carte. Tab passe d'une carte à la suivante.

### Bandeau d'alerte (`alerte`)
- Pleine largeur, tout en haut de la page, au-dessus du menu (emplacement « alertes » de
  `Base.astro`). Temporaire, jamais permanent, sans fermeture automatique.
- Niveaux `info` (défaut), `succes`, `avertissement`, `critique`, `neutre`. Le niveau est aussi
  dit en texte caché visuellement, pour ne pas reposer sur la couleur seule.
- Texte de 1 ou 2 lignes, au plus un lien; action facultative de 4 mots au plus, sans
  ponctuation finale (bloquant); bouton × et touche Échap pour fermer, et le bandeau reste fermé
  pendant la visite. Un seul bandeau par page (bloquant). Focus blanc sur fond foncé.
- Les couleurs des niveaux reprennent les valeurs du kit (jetons `--poc-*`, ADR 0016 et 0029).

### Notifications (nouveau, sans module)
- Confirmation brève et non bloquante après l'envoi d'un formulaire : « Inscription enregistrée »,
  « Demande envoyée » (un nom et un verbe, sans point).
- Une seule à la fois, en bas au centre, pleine largeur moins les marges sur mobile, 320 à 540 px
  sur grand écran; fond foncé neutre et icône de validation.
- Fermeture automatique selon la longueur : 5 s (1 ligne), 7,5 s (2 lignes), 10 s (3 lignes ou
  avec une action); en pause au survol ou au focus. Annoncée par `aria-live="assertive"`. Une
  action éventuelle doit aussi exister ailleurs dans la page. Le message de confirmation dans le
  formulaire reste affiché.

### Témoignage (`temoignage`)
- Citation centrée entre guillemets sur une carte claire, puis nom, rôle et entreprise (nouveau
  champ facultatif). 50 mots au plus (bloquant), des bénéfices précis.
- Jamais de citation inventée ni de propos déformés; logos seulement avec permission; éviter
  d'empiler beaucoup de témoignages.

## Conséquences
- Le témoignage du prêt aux petites entreprises (Nadia Ouellet) est un exemple fictif, marqué
  « Témoignage fictif ». La fiche LEAF l'interdirait sur un vrai site : à remplacer par un vrai
  témoignage autorisé ou à retirer avant toute mise en production.
- Les adresses bdc.ca du pied de page anglais sont à valider (rapport de liens externes de la CI).
- Le catalogue des modules (`docs/modules.md`) et les fiches Notion « Bandeau d'alerte »,
  « Cartes », « Tuiles » et « Témoignage » décrivent les nouvelles options.
