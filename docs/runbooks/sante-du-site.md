# Santé du site (tableau de bord)

Page : [/fr/sante-du-site/](https://www.pocbdc.info/fr/sante-du-site/) et
[/en/site-health/](https://www.pocbdc.info/en/site-health/), lien « Santé du site » dans le pied
de page. Décision : [ADR 0027](../adr/0027-seo-geo-sante-du-site.md).

## Ce qui est mesuré
| Score | Comment | Bon |
|---|---|---|
| Accessibilité | part des pages sans violation grave (axe-core, WCAG 2.1 AA + 2.2 AA) | 90+ |
| SEO | part des règles SEO respectées (`tests/sante/regles-seo-geo.mjs`) | 90+ |
| GEO | part des règles GEO respectées (notre grille, voir [SEO et GEO](../seo-geo.md)) | 90+ |
| Performance | score Lighthouse moyen de 4 pages types (profil ordinateur) | 90+ |
| Liens | part des liens internes qui répondent | 90+ |

À surveiller : 70 à 89. À corriger : moins de 70. Une « erreur » est un problème à corriger;
un « avertissement » est une recommandation (ex. « En bref » manquant, lien externe à vérifier).

## Quand le scan tourne
Workflow **Santé du site** (`.github/workflows/sante.yml`) : chaque nuit à 2 h (Toronto),
après chaque **Déploiement** réussi, ou à la main (Actions > Santé du site > Run workflow).
Environ 3 minutes. Il utilise le rôle AWS du déploiement et le secret `SITE_IDENTIFIANTS`
(déjà en place) : rien à configurer.

Le rapport va dans `s3://<compartiment du site>/sante/donnees/` (`rapport.json`, et
`historique.json` qui garde les 90 derniers scans). Le résumé des scores s'affiche aussi
dans l'onglet Summary de chaque exécution.

## Corriger un problème
Bouton **Demander à Ti-Joe** sur la ligne du problème : l'Espace Ti-Joe s'ouvre avec la
demande déjà rédigée (page, catégorie, règle). Ti-Joe ouvre une PR; la correction apparaît
au scan qui suit la mise en ligne.

## Lancer le scan en local
```bash
cd site && npm run build
npm run sante                       # dist/ servi en local, rapport dans sante-sortie/
SANTE_URL=https://www.pocbdc.info SANTE_IDENTIFIANTS='utilisateur:motdepasse' npm run sante
```

## En cas de problème
- **« Aucun scan pour le moment »** : le workflow n'a pas encore tourné, ou il a échoué
  (voir Actions). Un aperçu de PR n'a jamais de données.
- **Performance « non mesuré »** : Lighthouse n'a pas pu s'exécuter (voir le journal).
- **Erreur 403 en série** : le pare-feu (WAF) limite à 1 000 requêtes / 5 min par adresse IP.
  Le scan en fait quelques centaines (un seul navigateur, fichiers en cache); relancer plus tard.
