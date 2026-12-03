# Sondages Formbricks : créer et suivre un sondage

Formbricks Cloud affiche de courts sondages sur le site ([ADR 0008](../adr/0008-courriel-ses-sondages-formbricks.md)).
Le site charge Formbricks seulement si la personne accepte la « Mesure d'audience » dans le
bandeau des témoins. Sans ce consentement, aucun sondage ne s'affiche.

## Créer le sondage « Cette page vous a-t-elle été utile? »

1. Dans Formbricks, ouvrir l'espace de travail du PoC, puis **Surveys > Create survey**.
   Partir de zéro (ou du modèle le plus proche) et choisir le type **Website & App**.
2. **Questions** :
   - Question 1, à choix unique : « Cette page vous a-t-elle été utile? » avec « Oui » et « Non ».
   - Question 2, texte libre, facultative : « Que pourrions-nous améliorer? »
3. **Langues** : ajouter l'anglais. Codes à utiliser : `fr` (langue par défaut) et `en`.
   Traduire chaque question :
   - « Was this page helpful? », « Yes », « No »;
   - « What could we improve? »
   Faire relire la version anglaise.
4. **Paramètres** :
   - Déclencheur : la vue de page (*New session* ou une action « page vue »), limité aux
     adresses qui contiennent `/fr/` ou `/en/`.
   - Délai : environ 20 secondes, pour ne pas gêner la lecture.
   - Fréquence : une seule fois par personne.
   - Position : en bas à droite.
5. **Publier**. Le sondage apparaît dès la page suivante, sans PR ni déploiement.

## Tester

Sur www.pocbdc.info, dans une fenêtre privée, accepter « Mesure d'audience », lire une page
une vingtaine de secondes, répondre, puis voir la réponse dans **Surveys > Responses**.

## Bon à savoir

- **Le sondage ne s'affiche pas en anglais** : le site demande la langue `en`. Si l'anglais
  n'existe pas dans l'espace (Configuration > Survey languages, code `en`), n'est pas activé
  dans le sondage ou si une question ou un choix n'a pas de texte anglais, Formbricks
  n'affiche rien. Corriger, republier, puis tester dans une nouvelle fenêtre privée.

- Offre gratuite : environ 250 réponses par mois. Vérifier le forfait à la fin de l'essai Pro.
- Ne demander aucun renseignement personnel dans un sondage (le PoC n'en a pas besoin).
- Pour retirer un sondage : le mettre en pause dans Formbricks.
