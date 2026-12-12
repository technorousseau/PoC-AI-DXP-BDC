# Catalogue des modules du site

Une page du site est une **suite de modules** (blocs), choisis et placés dans l'ordre voulu.
Ce catalogue liste les 26 modules utilisables, ce qu'ils font, quand s'en servir et quoi écrire
dans Notion pour les obtenir. Il est recopié dans Notion (page **Catalogue des modules**, sous
« PoC bdc.ca : rédaction avec Ti-Joe ») pour les rédacteurs.

- Source technique : `site/src/content.config.ts` (champs et limites, validés au build) et
  `site/src/components/modules/` (affichage).
- Un test (`tests/catalogue-modules.test.mjs`, dans `npm run test:content`) échoue si un
  module du site n'a pas sa fiche ici : un nouveau module arrive toujours avec sa documentation.
- Exemples en ligne : <https://www.pocbdc.info> (mot de passe du PoC).

## Comment ça marche dans Notion

Dans une page de la base **Contenus**, chaque module est une section `##` du corps de la page,
dans l'ordre d'affichage. Les étiquettes en gras (**Titre :**, **Texte :**) disent à Ti-Joe
quel champ remplir. Une section absente = pas de module. Intertitres d'un texte libre : `###`.

Les règles de toutes les pages s'appliquent à chaque module ([normes de contenu](normes-contenu.md)) :
titres avec majuscule au premier mot seulement et sans deux-points, nombres en chiffres,
« 100 000 $ » / « $100,000 », pas d'italique, chaque chiffre avec sa source et sa date,
images seulement de la Médiathèque.

## Les gabarits (le cadre de la page)

Le gabarit choisit la mise en page générale; les modules remplissent la page.

| Gabarit (propriété Notion « Gabarit ») | Pour | Modules |
|---|---|---|
| `accueil-section` | page d'accueil d'une section (ex. À propos) | au choix |
| `campagne` (Notion) = `accueil-section` (site) | page de campagne, souvent pour un centre | au choix; modèle « Nouvelle campagne » |
| `article` | texte long (annonce, étude) | Héros + Texte libre + au choix |
| `produit` | page de financement ou de service | commence obligatoirement par un Héros **avec bouton**; modèle « Nouvelle page de financement » |
| `ressource` | article, guide, modèle, outil, webinaire de la section Ressources | Texte libre; classement, boîte de droite et suggestions ajoutés automatiquement; modèle « Nouvelle ressource » |

Ajoutés automatiquement, sans module : fil d'Ariane, « En bref » (sous le héros, si la page
en a un), date de mise à jour, menu du haut sur 2 lignes (ligne du haut + menu principal à
méga-menus, [ADR 0028](adr/0028-menu-sur-2-lignes.md)), pied de page calqué sur bdc.ca (ses liens
se modifient dans `site/src/data/pied.json`, [ADR 0032](adr/0032-pied-de-page-et-fiches-leaf.md)),
notification brève après l'envoi d'un formulaire (« Inscription enregistrée »), assistant
« Une question? », témoins.

## Liste des modules

| Famille | Modules |
|---|---|
| Haut de page | Bandeau d'alerte, Héros |
| Navigation | Liens rapides, Tuiles |
| Texte et visuels | Texte libre, Cartes, Liste, Étapes, Image avec légende, Mission |
| Chiffres et preuves | Impact (chiffres), Témoignage, Certification |
| Produit et financement | Options, Admissibilité, Questions fréquentes, Notes en bas de page |
| Outils | Calculatrice de prêt, Liste de ressources |
| Conversion | Appel à l'action, Formulaire, Prise de rendez-vous, Infolettre, Nous joindre, Avis du lecteur |
| Personnalisation | Bloc régional |

---

## Haut de page

### Bandeau d'alerte (`alerte`)

Un bandeau pleine largeur tout en haut de la page, au-dessus du menu, selon la fiche LEAF
« Alertes » (ADR 0032) : 1 ou 2 lignes, au plus un lien dans le texte, une action facultative
(un verbe et un nom, 4 mots au plus, sans ponctuation finale) et un bouton × pour le fermer
(aussi avec Échap). Fermé, il reste fermé pendant la visite.
**Niveaux :** `info` (bleu, par défaut), `succes` (vert), `avertissement` (jaune),
`critique` (rouge), `neutre` (foncé).
**Quand :** annonce urgente ou temporaire (ex. fusion BDC-EDC), jamais permanente. Un seul
bandeau par page (bloquant). Retirez-le quand l'annonce n'est plus d'actualité.
**Exemple :** À propos.

```txt
## Bandeau d'alerte
Texte : Projet de fusion BDC-EDC annoncé dans le budget fédéral 2026 : rien ne change aujourd'hui.
Lien : [Ce que ça change pour vous](/fr/annonces/fusion-bdc-edc/) (facultatif)
Action : (facultatif) [Lire la foire aux questions](/fr/annonces/fusion-bdc-edc/)
Niveau : info / succes / avertissement / critique / neutre (facultatif)
Fermable : oui / non (facultatif)
```

### Héros (`heros`)

La bannière du haut de la page, selon l'anatomie LEAF de BDC (ADR 0030) : surtitre, grand
titre (H1), texte, crochet ou infos brèves, bouton, mention et image.
**Quand :** une seule fois par page, tout en haut; obligatoire avec bouton dans le gabarit
`produit`. Un « En bref » (1 ou 2 phrases qui répondent seules à la question de la page,
40 à 320 caractères) s'affiche dessous : écrivez-le dans la citation du haut de la page.
**Exemple :** Prêt aux petites entreprises.

```txt
## Héros
Surtitre : (facultatif) Financement (32 caractères au plus, affiché en majuscules)
Titre : Prêt aux petites entreprises (32 caractères recommandés, 40 au plus)
Accroche : Jusqu'à 350 000 $ pour faire avancer votre entreprise
Intro : (facultatif) 1 ou 2 phrases (accroche + intro : 120 caractères recommandés)
Crochet : (facultatif) Aucune vérification de crédit à cette étape (45 caractères au plus)
Infos : (facultatif, ressources, 3 au plus, pas avec un crochet) Guide · PDF 1,3 Mo
Image : (facultatif) @bureau-conseil (à droite sur grand écran, dessous sur mobile)
Bouton : (facultatif) Vérifier mon admissibilité (dit ce qui va se passer, 20 caractères recommandés)
Second bouton : (facultatif, à contour) En savoir plus
Mention : (facultatif) Date limite ou conditions, 65 caractères recommandés; peut être un lien
```

Évitez un bouton qui mène plus bas dans la même page (une ancre) : BDC le déconseille.

## Navigation

### Liens rapides (`liens-rapides`)

Une rangée de liens vers les pages les plus demandées de la section.
**Quand :** sous le héros d'une page d'accueil de section. **Exemple :** À propos.

```txt
## Liens rapides
Titre : En apprendre plus sur nous
- [Qui nous sommes](https://www.bdc.ca/fr/a-propos/qui-nous-sommes)
- [Ce que nous faisons](https://www.bdc.ca/fr/a-propos/nous-faisons)
```

### Tuiles (`tuiles`)

Des tuiles cliquables (titre et flèche, 4 par rangée) vers d'autres pages. Toute la tuile est
un lien (fiche LEAF « Cartes », ADR 0032).
**Quand :** « Découvrez également » en bas de page. **Exemple :** À propos.

```txt
## Tuiles
Titre : Découvrez également
- [Qui nous sommes](https://www.bdc.ca/fr/a-propos/qui-nous-sommes)
- [B Corp](https://www.bdc.ca/fr/a-propos/developpement-durable/b-corp)
```

## Texte et visuels

### Texte libre (`contenu`)

Le corps rédigé de la page (paragraphes, intertitres, listes, liens), à l'endroit choisi.
**Quand :** articles, annonces, ressources. Intertitres en `###` dans Notion.
**Exemple :** Gérer ses flux de trésorerie (Ressources).

```txt
## Texte de la page
### Premier intertitre
Votre texte…
```

### Cartes (`cartes`)

De 2 à 4 colonnes de cartes : titre, texte court, lien et image facultatifs. Selon la fiche
LEAF « Cartes » (ADR 0032), une carte traite un seul sujet et mène à une seule action : quand
elle a un lien, toute la carte est cliquable, le libellé du lien et la flèche s'affichent en
bas, et le titre (court) sert de nom au lien pour les lecteurs d'écran.
**Quand :** présenter des offres, des avantages ou des raisons de choisir BDC. Ne mélangez pas
des cartes avec et sans lien dans un même groupe. **Exemple :** À propos.

```txt
## Cartes
Titre : Ce que nous pouvons faire pour votre PME
Colonnes : 3 (2 à 4, facultatif)
- Financement souple : Obtenez un prêt qui fonctionne pour vous. [En savoir plus](https://www.bdc.ca/fr/financement) · image : (facultatif)
- Consultation : Améliorez la performance de votre entreprise. [En savoir plus](https://www.bdc.ca/fr/consultation)
```

### Liste (`liste`)

Une liste à puces en grille, de 2 à 12 éléments.
**Quand :** « À quoi peut servir le prêt », « Ce que vous apprendrez ». **Exemple :** Prêt aux petites entreprises.

```txt
## Liste
Titre : À quoi peut servir le prêt
Texte : (facultatif)
- Acheter de l'équipement
- Embaucher et former
```

### Étapes (`etapes`)

De 2 à 6 étapes, numérotées ou non, avec un lien facultatif en dessous.
**Quand :** « Comment faire une demande » (numérotées), « Comment ça fonctionne » (sans numéros).
**Exemple :** Prêt aux petites entreprises.

```txt
## Étapes
Titre : Faire une demande en ligne en 3 étapes
Numérotées : oui / non
1. Vérifiez votre admissibilité : 2 minutes, sans vérification de crédit.
2. Remplissez la demande : …
```

### Image avec légende (`image`)

Une image de la Médiathèque, sur toute la largeur, avec une légende facultative. Le texte
alternatif vient de la fiche de l'image. Formats : 16/9 (par défaut), 21/9 (bandeau), 4/3, 1/1.
**Exemple :** À propos.

```txt
## Image avec légende
Image : @bureau-conseil
Légende : Nos équipes conseillent les entrepreneurs à chaque étape de leur croissance.
Format : 21/9
```

### Mission (`mission`)

Une grande phrase mise en valeur (raison d'être, promesse), avec un lien facultatif.
**Quand :** une fois par page, pour un message fort. **Exemple :** À propos.

```txt
## Mission
Titre : Notre raison d'être et valeurs
Texte : Paver la voie à ceux et celles qui imaginent et bâtissent un monde meilleur
Lien : (facultatif) [En savoir plus](https://www.bdc.ca/fr/a-propos/qui-nous-sommes/raison-d-etre-valeurs)
```

## Chiffres et preuves

### Impact, chiffres (`impact`)

De grands chiffres avec leur libellé. **Chaque chiffre a une source (URL) et une date** :
sans source, le build refuse la page et Ti-Joe la demande. **Exemple :** À propos.

```txt
## Impact (chiffres)
Titre : Notre impact
- 100 000+ : propriétaires d'entreprise avec qui nous travaillons (source : https://www.bdc.ca/fr/a-propos, 2026-12-02)
```

### Témoignage (`temoignage`)

Une citation de client centrée sur une carte claire, puis son nom, son rôle, son entreprise et
une photo facultative (Médiathèque), selon la fiche LEAF « Témoignage » (ADR 0032).
La citation fait 50 mots au plus (bloquant) et décrit des bénéfices précis. Jamais de citation
inventée : un vrai témoignage exige l'accord écrit du client; un exemple porte « Fictif : oui »
et le site affiche « Témoignage fictif ». Un seul témoignage par section.
**Exemple :** Prêt aux petites entreprises.

```txt
## Témoignage
Citation : (20 caractères au moins, 50 mots au plus)
Nom :
Rôle : propriétaire d'un atelier d'ébénisterie
Entreprise : (facultatif)
Image : (facultatif) @…
Fictif : oui / non
```

### Certification (`certification`)

Un encadré pour une certification ou un engagement, avec ses liens.
**Exemple :** À propos (attestation APRA).

```txt
## Certification
Titre : BDC obtient la certification APRA Phase 1 du CCEA
Texte :
- [En savoir plus sur APRA](https://www.ccib.ca/fr/pair/)
```

## Produit et financement

### Options (`options`)

De 2 à 3 formules côte à côte : titre, étiquette, points forts, critères et bouton, avec une
note et un lien facultatifs dessous. **Quand :** comparer deux prêts ou deux forfaits.
**Exemple :** Prêt aux petites entreprises.

```txt
## Options
Titre : Plus rapide ou plus souple, à vous de choisir
### Option 1
Titre : Jusqu'à 100 000 $
Étiquette : Approbation plus rapide
Points forts :
- …
Critères :
- …
Bouton : [Faire une demande](…)
### Option 2
…
Note sous les options : (facultatif) Respecter ces critères ne garantit pas l'approbation.
```

### Admissibilité (`admissibilite`)

Un tableau de 1 à 10 critères : le libellé et l'exigence. **Exemple :** Prêt aux petites entreprises.

```txt
## Admissibilité
Titre : Êtes-vous admissible
- Emplacement : entreprise établie au Canada
- Revenus : …
```

### Questions fréquentes (`faq`)

De 2 à 15 questions en accordéon, selon la fiche LEAF de BDC (ADR 0031) : « + » qui devient
« × », titre de la section à gauche sur grand écran. Les moteurs de recherche et de réponse IA
lisent ces questions (données structurées) : préférez ce module à une FAQ dans le texte libre.
**Écrire :** des questions courtes (30 caractères visés), construites de la même façon; des
réponses en phrases complètes, l'essentiel d'abord. **Exemple :** Prêt aux petites entreprises.

```txt
## Questions fréquentes
Titre : Questions fréquentes
Une seule réponse ouverte à la fois : (facultatif) oui
### Combien de temps faut-il pour obtenir une réponse?
Réponse…
```

### Notes en bas de page (`notes`)

Les conditions et précisions, numérotées dans l'ordre des renvois ¹ ² ³ du texte (1 à 10).
**Exemple :** Prêt aux petites entreprises.

```txt
## Notes en bas de page
1. Sous réserve de l'approbation du crédit.
```

## Outils

### Calculatrice de prêt (`calculatrice-pret`)

La calculatrice de versements (montant, taux, durée), calculée dans le navigateur du visiteur.
**Exemple :** Prêt aux petites entreprises, Calculatrice de prêt (Ressources).

```txt
## Calculatrice
Titre : Estimez vos versements
Texte : (facultatif)
```

### Liste de ressources (`ressources`)

Les ressources du site, de la plus récente à la plus ancienne, filtrées par sujet ou par type;
avec « Filtres : oui », le visiteur filtre lui-même. **Exemple :** accueil Ressources.

```txt
## Liste de ressources
Titre : Toutes les ressources
Sujet : (facultatif) Argent et finances
Type : (facultatif) Guide
Nombre : (facultatif, 60 au plus)
Filtres : oui / non
```

## Conversion

### Appel à l'action (`appel-action`)

Un titre, une phrase et un ou deux boutons. **Quand :** fin de page, « Vous ne trouvez pas ce
que vous cherchez? ». **Exemple :** accueil Ressources.

```txt
## Appel à l'action
Titre : Vous ne trouvez pas ce que vous cherchez?
Texte : (facultatif)
Bouton : [Trouver un centre d'affaires](https://www.bdc.ca/fr/centres-affaires)
Bouton secondaire : (facultatif)
```

### Formulaire (`formulaire`)

Un formulaire envoyé à HubSpot avec le nom de la page, la langue et le centre. Le courriel est
toujours demandé; choisissez les autres champs (prénom, nom, entreprise, téléphone, message)
et ne demandez que l'utile (Loi 25). Un guide à télécharger peut être offert après l'envoi.
**Exemple :** campagne Vaughan, Prêt aux petites entreprises.

```txt
## Formulaire
Titre : Parlons de votre projet
Texte : (facultatif)
Champs : prénom, nom, entreprise
Obligatoires : prénom, nom
Bouton : (facultatif) Être rappelé
Téléchargement : (facultatif) [Le guide en PDF](/fichiers/ressources/…pdf)
```

### Prise de rendez-vous (`rendez-vous`)

Un encadré pour réserver une rencontre avec un directeur de comptes (lien HubSpot Meetings),
ou, sans lien, un renvoi au formulaire de la page. Durée de 15 à 120 minutes, jusqu'à 4 points.
Ne nommez jamais un vrai directeur de comptes sans son accord. **Exemple :** campagne Québec.

```txt
## Prise de rendez-vous
Titre : Prenez rendez-vous avec un directeur de comptes
Texte :
Durée : 30
Lien HubSpot Meetings : (facultatif) https://meetings-na3.hubspot.com/…
- Gratuit et sans engagement
```

### Infolettre (`infolettre`)

L'inscription à l'infolettre (courriel, consentement, envoi à HubSpot). **Exemple :** À propos.

```txt
## Infolettre
Titre : Restez à l'affût
Texte : Recevez par courriel des conseils d'affaires…
```

### Nous joindre (`contact`)

Un bandeau « Parlez-nous » : courriel, téléphone (format 1-888-463-6232) et clavardage, qui
ouvre l'assistant du site. **Exemple :** Prêt aux petites entreprises.

```txt
## Nous joindre
Titre : Une question sur nos prêts
Courriel : [Écrivez-nous](https://www.bdc.ca/fr/nous-joindre)
Téléphone : 1-877-232-2269
Précision : Nous vous rappelons en moins de 48 heures.
Clavardage : oui / non
```

### Avis du lecteur (`avis`)

« Cette ressource vous a-t-elle aidé? » avec oui / non, mesuré dans GA4 et suivi d'un court
sondage Formbricks. Ajouté automatiquement aux ressources; utile aussi sur d'autres pages.
**Exemple :** toute ressource.

```txt
## Avis du lecteur
Question : (facultatif, sinon « Cette ressource vous a-t-elle aidé? »)
```

## Personnalisation

### Bloc régional (`regional`)

L'équipe du centre d'affaires du visiteur (directeur ou directrice, téléphone, adresse) et 3
façons d'aider. Le site choisit le centre selon la ville du visiteur; `{centre}` est remplacé
par son nom. Sur une page pour un seul centre (propriété « Centre »), ce centre est affiché
directement. **Exemple :** À propos, campagnes.

```txt
## Bloc régional
Titre : Un défi ou une occasion? L'équipe de {centre} en parle avec vous.
Texte :
- Financer votre prochaine étape : …
- Prendre des décisions en toute confiance : …
Titre national : (facultatif) Un défi ou une occasion? Parlons-en près de chez vous.
Texte national : (facultatif)
```

---

## Créer une page à partir d'un modèle vide

1. Dans **Contenus** : flèche à côté de **New** › modèle **Page vide (à composer)**. Remplissez
   les propriétés : Titre, Langue, Clé de traduction, Chemin, Gabarit (souvent
   `accueil-section`), Centre.
2. Écrivez la description (70 à 160 caractères) et, si possible, l'« En bref » dans la citation du haut.
3. Ajoutez les modules un par un : dans le **Catalogue des modules**, ouvrez la fiche, copiez
   le bloc « À écrire dans Notion » et collez-le à l'endroit voulu. L'ordre des sections est
   l'ordre de la page. Commencez presque toujours par un **Héros**.
4. Faites la version EN (même Clé de traduction), ou écrivez « Ti-Joe : traduis cette page en
   anglais dans la page EN » en commentaire.
5. Passez les deux pages à **Approuvé** : Ti-Joe ouvre la PR FR/EN avec un aperçu; une
   personne approuve dans GitHub.

### En faire un modèle réutilisable

Une page composée qui servira souvent (ex. page d'événement) peut devenir un modèle :

- **Dans Notion** : Contenus › flèche à côté de **New** › **+ New template**, collez les
  sections (avec des exemples entre parenthèses), nommez le modèle (« Nouvel événement »).
- **Ou demandez-le** : sur la page « PoC bdc.ca : rédaction avec Ti-Joe », commentaire
  « Ti-Joe : crée un modèle pour une page d'événement avec Héros, Liste, Étapes, Prise de
  rendez-vous et Formulaire ».

### Exemple : page d'événement

Héros (titre, date et lieu dans l'accroche, bouton « S'inscrire ») › Liste « Au programme » ›
Étapes « Comment ça se passe » (sans numéros) › Image avec légende › Questions fréquentes ›
Formulaire (prénom, nom, entreprise; bouton « S'inscrire ») › Bloc régional.

### Il manque un module?

Si aucun module ne convient (ex. un compte à rebours, une carte géographique), demandez-le à
Ti-Joe dans l'Espace Ti-Joe : il crée le module (composant, champs, fiche de ce catalogue,
fiche Notion) dans une PR que l'équipe technique relit avant la fusion. Un nouveau **gabarit**
(une mise en page différente, comme `ressource`) suit le même chemin avec un ADR.
