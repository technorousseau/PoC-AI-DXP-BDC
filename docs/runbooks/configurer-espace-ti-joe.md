# Configurer l'Espace Ti-Joe

L'Espace Ti-Joe est la page où les invités demandent un changement à Ti-Joe, voient un
aperçu, puis où une personne approbatrice publie. Adresses :

- <https://www.pocbdc.info/ti-joe> (adresse courte, mène à la version française)
- <https://www.pocbdc.info/fr/ti-joe/> et <https://www.pocbdc.info/en/ti-joe/>

Décision : [ADR 0012](../adr/0012-agent-ti-joe.md). Coûts : [ADR 0013](../adr/0013-controle-couts-claude.md).

## Comment ça marche

```mermaid
sequenceDiagram
  participant I as Invité (compte Cognito)
  participant E as Page /ti-joe + API /api/ti-joe
  participant G as GitHub
  participant T as Ti-Joe (workflow Ti-Joe)
  participant A as Approbateur
  I->>E: Demande (10 par personne par jour)
  E->>G: Ticket « @ti-joe » (étiquette espace-ti-joe, aucun nom ni courriel)
  G->>T: Déclenche Ti-Joe (Sonnet, 2 $ US max)
  T->>G: Branche + commentaire de suivi
  E->>G: Ouvre la PR (titre et résumé proposés par Ti-Joe)
  G->>G: Qualité + Aperçu (pr-N.apercu.pocbdc.info)
  E-->>I: État, message de Ti-Joe, lien d'aperçu
  A->>E: « Approuver et publier » (seulement si tous les contrôles sont verts)
  E->>G: Fusion de la PR → workflow Déploiement → en ligne en ~2 min
```

- Le mot de passe partagé du site donne accès à la page. Faire une demande exige un
  compte personnel : groupe `publieurs` (demander) ou `approbateurs` (demander et publier).
- Après le clic sur « Approuver et publier » (et la confirmation), le bouton affiche
  « Publication en cours… » et la carte montre aussitôt un encadré avec une roue qui
  tourne (ou, en cas de refus, la raison en rouge, au même endroit). Ensuite, la carte de la demande montre un encadré « ✓ Approuvé et
  publié à 12 h 52. Le site sera à jour vers 12 h 54. », mis en vue automatiquement. Cet
  encadré reste 30 minutes dans le navigateur de la personne qui a publié.
- Chaque demande et chaque approbation est consignée dans la table DynamoDB
  `pocbdc-demandes-ti-joe` (qui, quand, quoi). GitHub ne reçoit que le texte de la demande,
  parce que le dépôt est public.
- Limites : 10 demandes par personne et par jour, 30 au total par jour (variables Terraform
  `quota_ti_joe_personne` et `quota_ti_joe_global`), en plus des plafonds par tâche de Ti-Joe.
- L'aperçu montre la version nationale des pages, sans balises de mesure. Il demande le
  même mot de passe que le site (le navigateur le redemande pour chaque adresse d'aperçu).
  Il disparaît quand la PR est fermée, et au plus tard après 30 jours.

## Mise en service (une seule fois, après la fusion de la PR)

1. **Infrastructure** : Actions > Infrastructure > Run workflow, action « plan », lire,
   puis « appliquer ». Nouveaux éléments : domaine de connexion Cognito, Lambda et routes
   `/api/ti-joe/*`, paramètre du jeton GitHub, compartiment et CDN des aperçus, certificat
   `*.apercu.pocbdc.info`. La validation du certificat prend quelques minutes.
2. **Variables du dépôt** (Settings > Secrets and variables > Actions > Variables) : ajouter
   `APERCU_ROLE_ARN` et `APERCU_BUCKET`, valeurs affichées dans la sortie
   `variables_github` du workflow Infrastructure.
3. **Jeton GitHub de l'Espace** (jamais dans le clavardage ni dans Git) :
   1. GitHub > Settings > Developer settings > Fine-grained tokens > Generate new token.
      Nom « Espace Ti-Joe », expiration 90 jours, accès au seul dépôt `PoC-AI-DXP-BDC`.
   2. Permissions du dépôt : Contents (lecture et écriture), Issues (lecture et écriture),
      Pull requests (lecture et écriture), Checks (lecture). Metadata (lecture) est ajouté
      automatiquement.
   3. Console AWS (région ca-central-1) > Systems Manager > Parameter Store >
      `/pocbdc/espace-ti-joe/jeton-github` > Modifier > coller le jeton > Enregistrer.
   4. Noter la date d'expiration : un jeton expiré bloque les nouvelles demandes.
4. **Comptes** : console AWS > Cognito > groupe d'utilisateurs `pocbdc-espace-ti-joe` >
   Utilisateurs > Créer un utilisateur (adresse courriel, invitation par courriel, mot de
   passe temporaire). Puis Groupes > `publieurs` ou `approbateurs` > Ajouter l'utilisateur.
   La personne choisit son mot de passe à sa première connexion.
   **Sans groupe, le compte ne peut rien demander** : la page affiche « Votre compte ne
   permet pas encore de faire des demandes ». Après un ajout à un groupe, la personne doit
   se déconnecter puis se reconnecter (le groupe est lu dans le jeton de connexion).

## Dépannage

- **Ti-Joe pose une question** : la carte affiche « Ti-Joe a répondu » et un bouton
  « Répondre à Ti-Joe ». Répondre là plutôt que de faire une nouvelle demande : une
  nouvelle demande repart sans le contexte de la première.

- **« Une erreur est survenue. (HTTP 404) » à l'envoi** : CloudFront transforme tout refus
  403 en page 404 (réglage du site statique). Côté API, un 403 veut dire « compte sans
  groupe » : vérifier le groupe Cognito, puis se déconnecter et se reconnecter.
- **Étiquette `espace-ti-joe`** : elle sert à repérer les tickets de l'Espace dans GitHub.
  La Lambda la pose dans un second appel si GitHub l'ignore à la création. Le bouton
  « Approuver et publier » ne dépend pas d'elle : il vérifie que la demande est consignée
  dans DynamoDB.

## Au quotidien

- **Retirer un accès** : Cognito > Utilisateurs > Désactiver (effet à la prochaine connexion,
  au plus une heure).
- **Mettre l'Espace en pause** : vider le paramètre du jeton GitHub (valeur
  `pause`), ou mettre `PUBLICATION_ACTIVE` à `false` pour bloquer toute mise en ligne.
- **Journal** : console AWS > DynamoDB > `pocbdc-demandes-ti-joe` > Explorer les éléments.
- **Refuser une demande** : fermer la PR dans GitHub; l'Espace affiche « Refusé ».
- Une demande qui modifie un workflow GitHub (`.github/workflows/`) ne peut pas être
  publiée depuis l'Espace : la fusion se fait alors dans GitHub.
