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
5. Une personne approuve et fusionne la PR. Ti-Joe passe la ligne à **Publié**.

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

## Limite connue

Le connecteur Notion fonctionne dans le projet Claude. Ti-Joe dans GitHub Actions
(`@ti-joe` dans un ticket) n'y a pas accès : il faudrait une intégration Notion interne
et un secret `NOTION_TOKEN`, à ajouter seulement si le besoin se confirme.
