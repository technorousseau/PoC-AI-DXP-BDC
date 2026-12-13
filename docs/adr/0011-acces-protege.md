# 0011. Site protégé par mot de passe au CDN + noindex

- Statut : Remplacé en partie par [0033](0033-page-de-connexion.md) (page de connexion au lieu de la fenêtre du navigateur)
- Date : 2026-12-02
- Décideur : Martin

## Contexte
Le site reproduit la marque et le contenu de BDC : il ne doit pas être confondu avec le
vrai site ni indexé.

## Décision
La fonction CloudFront « entrée » exige un identifiant partagé (authentification HTTP
Basic, valeur dans KeyValueStore). Toutes les pages ont `noindex, nofollow`, le CDN ajoute
`X-Robots-Tag`, `robots.txt` interdit tout, et l'URL canonique pointe vers bdc.ca.

## Conséquences
- Le mot de passe se change sans redéployer (KeyValueStore). Il n'est jamais dans Git.
- Les tests Lighthouse s'exécutent sur le build local, pas derrière le mot de passe.
