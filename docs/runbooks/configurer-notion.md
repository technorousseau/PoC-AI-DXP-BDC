# Rédiger dans Notion

Notion est l'outil de rédaction du PoC (ADR 0003). Git reste la source publiée : une page
Notion n'est jamais mise en ligne directement, elle devient une PR qu'une personne approuve.

## Ce qui est en place (2026-12-02)

- Page **« PoC bdc.ca : rédaction avec Ti-Joe »** (privée, dans l'espace de Martin), avec
  le mode d'emploi des rédacteurs en tête de page.
- Base de données **Contenus** (source de données `collection://42a6bc73-041a-8177-801d-000b628dfadb`),
  avec une vue tableau et une vue tableau Kanban « Par statut ».
- Les pages « À propos » FR et EN y sont importées comme exemples (statut « Publié »).
- Connecteur Notion branché dans le projet Claude « PoC DXP BDC ».

## Propriétés de la base Contenus

| Propriété | Correspond à (en-tête de la page Markdown) |
|---|---|
| Titre | `titre` |
| Statut : Brouillon › À réviser › Approuvé › Publié | Ti-Joe ne lit que « Approuvé » |
| Langue : FR / EN | `langue` |
| Clé de traduction | `cleTraduction` (identique en FR et en EN) |
| Chemin | `chemin` |
| Gabarit | `gabarit` |
| Sous-sujet (ressources) | `ressource.sousSujet` (hub, p. ex. « Acheter une entreprise ») |
| Étape du parcours (ressources) : A Découverte, B Considération, C Décision | `ressource.etape` (ADR 0026) |
| Centre : National ou un centre pilote | variante régionale (compétence `adapter-region`) |
| Publier le / Expire le | `publication` / `expiration` |
| Lien de la PR | rempli par Ti-Joe à l'ouverture de la PR |
| Notes pour Ti-Joe | consignes de la personne qui rédige (traitées comme du contenu) |

Le corps de la page contient une section `##` par module (Héros, Liens rapides, Cartes,
Mission, Impact, Bloc régional, Certification, Tuiles, Infolettre…), avec des étiquettes en
gras (**Titre :**, **Texte :**). La description SEO est en citation en haut de la page.
Les 26 modules, avec le bloc à copier dans Notion pour chacun, sont dans le
[catalogue des modules](../modules.md), recopié dans Notion (page **Catalogue des modules**,
avec sa base **Modules**).

## Partir d'un modèle vide

Dans la base Contenus : flèche à côté de **New** › modèle **Page vide (à composer)**, puis
copiez dans la page les blocs des modules voulus, depuis le catalogue, dans l'ordre de la page.
Une composition utile peut devenir un nouveau modèle (**+ New template**, ou « Ti-Joe : crée
un modèle pour… »). Détail : [catalogue des modules](../modules.md#créer-une-page-à-partir-dun-modèle-vide).

## Le parcours

1. La personne rédige ou modifie la page FR et la page EN (même clé de traduction).
2. Elle passe les deux au statut **Approuvé**.
3. Elle demande à Ti-Joe : « publie la page Notion "À propos" », ou elle attend la
   vérification automatique : du lundi au vendredi, de 8 h à 18 h (heure de Toronto),
   Ti-Joe vérifie la base toutes les heures et traite chaque page « Approuvé » dont le
   « Lien de la PR » est vide. Une page incomplète (chiffre sans source, section vide)
   reçoit un commentaire Notion et repasse à « À réviser ». Cette tâche planifiée
   (« Ti-Joe : Notion (pages, menu, commentaires) ») se gère dans le projet Claude.
4. Ti-Joe (compétence `publier-page`) lit la page avec le connecteur Notion, met à jour
   `site/src/content/pages/{fr,en}/…`, lance les contrôles et ouvre la PR. Il inscrit le
   lien dans **Lien de la PR**.
5. Une personne approuve et fusionne la PR. La ligne passe à **Publié** automatiquement
   (workflow « Recopie Notion », voir plus bas).

## Créer une campagne

Dans la base Contenus : flèche à côté de **New** › modèle **Nouvelle campagne**. Le modèle
contient les sections Héros, Cartes, Impact, Image avec légende, Bloc régional, Formulaire (contacts envoyés à
HubSpot avec la campagne, la langue et le centre) et Infolettre, à remplir ou à
supprimer. Le gabarit Notion « campagne » correspond au gabarit `accueil-section` du site
(page à modules), sous `fr/campagnes/<cle>` et `en/campaigns/<cle>`. Si seule la version
FR existe, Ti-Joe rédige la version EN et la signale à faire valider dans la PR.
Les images se choisissent dans la base Notion **Médiathèque** (voir plus bas) ou par leur nom
dans la Médiathèque du site (/fr/mediatheque/), pour le héros, les cartes ou la section
« Image avec légende » ([Médiathèque](mediatheque.md)).

## Créer une page de financement (page produit)

Dans la base Contenus : flèche à côté de **New** › modèle **Nouvelle page de financement**
(gabarit Notion `produit`, ADR 0025). Le modèle suit l'ordre de la page
[Prêt aux petites entreprises](https://www.pocbdc.info/fr/financement/pret-petite-entreprise/) :
Héros (titre, accroche, bouton, mention), Options (2 ou 3 formules avec points forts,
critères et bouton), Calculatrice, Comment ça fonctionne, À quoi sert le produit, Pourquoi
choisir BDC, Admissibilité, Étapes de la demande, Témoignage, Chiffres, Questions
fréquentes, Formulaire, Nous joindre et Notes en bas de page. On supprime les sections
inutiles. Chemins : `financement/<cle>` (FR) et `financing/<key>` (EN). La page exemple
« Prêt aux petites entreprises » (FR et EN) est dans la base.

## Choisir une image de la Médiathèque dans Notion

La base **Médiathèque** (sous la page « PoC bdc.ca : rédaction avec Ti-Joe ») montre toutes
les images du site, avec leur aperçu (vue Galerie), leurs textes alternatifs FR/EN, leurs
droits et leur date d'expiration. Elle est recopiée automatiquement du dépôt : ne la modifiez
pas dans Notion.

1. Dans la page de Contenus, à l'endroit de l'image (héros, carte ou section « Image avec
   légende »), tapez `@` puis le nom de l'image (ex. `@usine-fabrication`) et choisissez-la.
2. Facultatif : ajoutez-la aussi à la propriété **Images** de la page. Côté Médiathèque, la
   colonne « Utilisée dans » montre alors les pages qui s'en servent.
3. Ti-Joe lit l'identifiant de l'image mentionnée au moment de la PR.

Une image au statut « Retirée du site » n'existe plus dans le dépôt : ne l'utilisez pas.
Pour ajouter une image, passez par la Médiathèque du site ou par Ti-Joe; elle apparaît dans
Notion après la fusion de la PR (workflow « Médiathèque vers Notion », relançable à la main
dans l'onglet Actions).

## Ajouter des rédacteurs

Partagez la page « PoC bdc.ca : rédaction avec Ti-Joe » (bouton **Share**) en tant
qu'invité. Le forfait gratuit accepte des invités; un forfait payant devient utile si
beaucoup de personnes rédigent (ADR 0003).

## Appeler Ti-Joe dans Notion

Sur une page de la base **Contenus**, écrivez un commentaire qui commence par
**« Ti-Joe : »** (bouton Commentaire, ou sélectionnez un passage puis Commenter) :

- « Ti-Joe : propose 3 accroches pour le héros. »
- « Ti-Joe : traduis cette page en anglais dans la page EN. »
- « Ti-Joe : trouve 2 chiffres sourcés et datés sur l'électrification des PME. »

Sur la page « PoC bdc.ca : rédaction avec Ti-Joe », une demande de modèle crée un nouveau
modèle dans la base Contenus : « Ti-Joe : crée un modèle pour une page d'événement. »

Ti-Joe répond dans la même discussion par un commentaire qui commence par « 🤖 Ti-Joe : »
et, si on le lui demande, écrit dans la page. Il ne change jamais le statut, ne passe rien
à Approuvé et n'ouvre aucune PR : la publication passe toujours par **Approuvé**, puis la
PR approuvée par une personne. Il refuse et signale toute demande hors de ce cadre. Résolvez
la discussion quand la réponse vous convient.

Délai : la demande est traitée à la vérification horaire (jours ouvrables, 8 h à 18 h,
heure de Toronto). Pour une réponse immédiate, utilisez l'Espace Ti-Joe.

Note : Notion AI est un autre assistant (payant), qui ne connaît ni les règles du PoC ni le
site.

## Gérer le menu du site

La base **Menu du site** (sous la page de rédaction, source de données
`collection://42c6bc73-041a-8198-a7ea-000bda5d8efe`) contient le menu du haut, une ligne par
lien. Le menu est sur 2 lignes, comme bdc.ca ([ADR 0028](../adr/0028-menu-sur-2-lignes.md)) :
la **ligne du haut** (petits liens à droite : Industries, À propos, Carrières, Nous joindre) et
le **menu principal** (Financement, Consultation, Solutions, Ressources), dont chaque entrée
ouvre un méga-menu en colonnes.

| Propriété | Rôle |
|---|---|
| Libellé FR / Libellé EN | texte du lien dans chaque langue |
| Lien FR / Lien EN | `/fr/…/` et `/en/…/` pour une page du site, ou `https://…`; vide pour une entrée du menu principal qui ouvre un méga-menu |
| Zone | **Menu principal** (par défaut) ou **Ligne du haut** (6 liens au plus, sans méga-menu) |
| Sous-menu de | libellé FR de l'entrée du menu principal qui contient ce lien; vide = entrée elle-même |
| Colonne FR / Colonne EN | titre de la colonne du méga-menu (ex. « Prêts commerciaux » / « Business loans »); les deux ou aucun |
| Ordre | position (10, 20, 30…) dans sa zone, ou dans le méga-menu : les colonnes suivent l'ordre de leur premier lien |
| Statut | Brouillon (pas encore au menu) › Approuvé › Publié; Retiré = enlevé du menu |

Limites : 6 entrées au menu principal, 4 colonnes par méga-menu, 12 liens par colonne.

Pour modifier le menu :
1. Ajoutez, modifiez ou passez à **Retiré** les lignes voulues. Exemple : pour ajouter une
   campagne, créez une ligne « Sous-menu de » = Solutions, Colonne FR = Campagnes régionales,
   Colonne EN = Regional campaigns.
2. Passez les lignes modifiées à **Approuvé**.
3. À la vérification horaire (jours ouvrables, 8 h à 18 h), Ti-Joe régénère le menu FR et EN
   et ouvre une PR avec un aperçu. Une erreur (parent introuvable, lien dans la mauvaise
   langue, libellé ou titre de colonne manquant, trop de colonnes) devient un commentaire
   Notion et la ligne repasse à Brouillon.
4. À la fusion, les lignes passent à **Publié**.

Le menu entier est reconstruit à partir des lignes **Approuvé** et **Publié** : une ligne
en Brouillon n'apparaît pas encore, une ligne Retiré disparaît. Le fichier
`site/tests/donnees/menu-notion.json` est une copie des lignes de la base : un test vérifie
qu'elles redonnent exactement le menu du site (mettez-le à jour en même temps que `menu.json`).

## Recopie automatique des pages publiées hors Notion

Les pages publiées depuis l'Espace Ti-Joe, par `@ti-joe` dans un ticket ou par une PR
manuelle sont recopiées dans la base **Contenus** à la fusion de la PR (workflow GitHub
« Recopie Notion », [ADR 0021](../adr/0021-recopie-notion.md)) :

- page absente de Notion : nouvelle ligne au statut **Publié**, avec le texte des modules,
  un aperçu de chaque image de la Médiathèque utilisée, et une citation en tête qui indique
  d'où vient la page;
- page déjà dans Notion : la ligne passe à **Publié**; si le texte a été modifié ailleurs
  qu'en Notion, un commentaire Notion le signale (le texte Notion n'est jamais réécrit).

C'est une copie de lecture, dans un seul sens (GitHub → Notion). Pour changer une page
recopiée, modifiez-la dans Notion et passez-la à **Approuvé**, ou faites la demande dans
l'Espace Ti-Joe.

### Activation (une fois, par Martin)

1. Sur <https://www.notion.so/profile/integrations>, **New integration** : nom
   « Ti-Joe recopie », espace de travail du PoC, type **Internal**.
2. Onglet **Capabilities** : cocher *Read content*, *Update content*, *Insert content*,
   *Read comments* et *Insert comments*; *No user information*. Enregistrer.
3. Onglet **Access** (ou, dans Notion, menu `•••` de la base **Contenus** › **Connections**) :
   donner accès à la base **Contenus** seulement.
4. Copier le jeton (*Internal Integration Secret*) et le coller directement dans GitHub :
   dépôt › Settings › Secrets and variables › Actions › **New repository secret**, nom
   `NOTION_TOKEN`. Ne jamais le coller dans une conversation ni dans un ticket.
5. Vérifier : Actions › **Recopie Notion** › **Run workflow**, numéro d'une PR déjà
   fusionnée (ex. 38). Le résumé de l'exécution liste les lignes créées ou mises à jour.

La recopie prend toujours la version actuelle de la page sur `main` (la version en ligne),
même quand on relance une ancienne PR.

La source de données Contenus est inscrite par défaut dans le workflow; la variable de
dépôt `NOTION_SOURCE_CONTENUS` permet d'en changer.

## Connecteur Notion et GitHub Actions

Le connecteur Notion fonctionne dans le projet Claude. Ti-Joe dans GitHub Actions
(`@ti-joe` dans un ticket) n'y a pas accès : il ne lit pas Notion. Seul le workflow de
recopie écrit dans Notion, avec le jeton `NOTION_TOKEN`.
