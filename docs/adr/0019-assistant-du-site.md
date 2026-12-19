# 0019. Assistant du site (chatbot) propulsé par Claude

- Statut : Accepté
- Date : 2026-12-03
- Décideur : Martin (option « Claude, répond avec le contenu du site »)

## Contexte
Martin veut un chatbot pour les visiteurs. Options présentées : un assistant Claude qui
répond avec le contenu du site, le clavardage gratuit de HubSpot (arbre de questions fixe),
ou seulement l'inscrire à faire.

## Décision
- Bouton « Une question? » / « Have a question? » sur chaque page, qui ouvre un panneau
  bilingue (`site/src/components/Assistant.astro`, `site/src/scripts/assistant.ts`).
- Les réponses viennent **seulement du contenu publié** : au build, l'intégration
  `site/integrations/corpus-assistant.mjs` écrit `assistant/corpus.json` (sections des pages
  FR/EN et centres d'affaires pilotes). Publier une page met donc l'assistant à jour.
- API `POST /api/assistant` (Lambda `pocbdc-assistant`, `infra/lambda/assistant/`) :
  Claude Sonnet 5.5 (règle de l'ADR 0013), effort « low », réponse de 2 à 5 phrases avec les
  pages sources en lien. Instructions et corpus mis en cache par l'API (coût réduit).
  En cas de refus par prudence, l'API reprend la demande sur un autre modèle (`fallbacks`).
- Garde-fous : contenu et question traités comme des données; aucun conseil personnalisé ni
  promesse de financement; aucun renseignement personnel demandé; quotas de 30 questions par
  visiteur et 400 par jour au total; 5 appels simultanés au maximum; clé API distincte avec
  limite de dépense mensuelle.
- Loi 25 : aucun témoin, conversation gardée seulement dans la page, IP jamais conservée
  (empreinte salée par jour, effacée après 2 jours), journaux sans texte (jetons seulement).
  GA4 reçoit l'événement `assistant_question` sans texte, si le visiteur a consenti.

- Depuis le 19 décembre 2026, le même panneau offre aussi un conseiller humain pendant les
  heures d'ouverture de la région du visiteur ([ADR 0034](0034-conseiller-humain-clavardage.md)).

## Conséquences
- Coût estimé : environ 1 cent US par question ou moins (Sonnet 5.5 à 2 $/10 $ US par million
  de jetons, corpus d'environ 5 000 jetons lu en cache). Au pire, 400 questions par jour, soit
  environ 4 $ US par jour. À mesurer dans CloudWatch (champs `entree`, `cache_lu`, `sortie`).
- L'assistant peut se tromper : avis « Réponses générées par IA » sous le champ.
- Quand le site grandira (corpus de plus de 120 000 caractères par langue), la fonction
  envoie seulement les sections les plus pertinentes à la question.
