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
| Centre : National ou un centre pilote | variante régionale (compétence `adapter-region`) |
| Publier le / Expire le | `publication` / `expiration` |
| Lien de la PR | rempli par Ti-Joe à l'ouverture de la PR |
| Notes pour Ti-Joe | consignes de la personne qui rédige (traitées comme du contenu) |

Le corps de la page contient une section `##` par module (Héros, Liens rapides, Cartes,
Mission, Impact, Bloc régional, Certification, Tuiles, Infolettre), avec des étiquettes en
gras (**Titre :**, **Texte :**). La description SEO est en citation en haut de la page.

## Le parcours

1. La personne rédige ou modifie la page FR et la page EN (même clé de traduction).
2. Elle passe les deux au statut **Approuvé**.
3. Elle demande à Ti-Joe : « publie la page Notion "À propos" », ou elle attend la
   vérification automatique : du lundi au vendredi, de 8 h à 18 h (heure de Toronto),
   Ti-Joe vérifie la base toutes les heures et traite chaque page « Approuvé » dont le
   « Lien de la PR » est vide. Une page incomplète (chiffre sans source, section vide)
   reçoit un commentaire Notion et repasse à « À réviser ». Cette tâche planifiée
   (« Ti-Joe : pages Notion approuvées → PR ») se gère dans le projet Claude.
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
Les images s'indiquent par leur nom dans la Médiathèque (/fr/mediatheque/), dans le héros,
les cartes ou la section « Image avec légende » ([Médiathèque](mediatheque.md)).

## Ajouter des rédacteurs

Partagez la page « PoC bdc.ca : rédaction avec Ti-Joe » (bouton **Share**) en tant
qu'invité. Le forfait gratuit accepte des invités; un forfait payant devient utile si
beaucoup de personnes rédigent (ADR 0003).

## Recopie automatique des pages publiées hors Notion

Les pages publiées depuis l'Espace Ti-Joe, par `@ti-joe` dans un ticket ou par une PR
manuelle sont recopiées dans la base **Contenus** à la fusion de la PR (workflow GitHub
« Recopie Notion », [ADR 0021](../adr/0021-recopie-notion.md)) :

- page absente de Notion : nouvelle ligne au statut **Publié**, avec le texte des modules
  et une citation en tête qui indique d'où vient la page;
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
