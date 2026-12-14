# 0033. Page de connexion et lien d'accès au lieu de la fenêtre de mot de passe

- Statut : Accepté
- Date : 2026-12-13
- Décideur : Martin (« les gens de la banque ne sont pas en mesure d'avoir un pop up qui n'est
  pas bloqué par la sécurité de la banque »; option choisie le 13 décembre à 18 h 31)

## Contexte
L'[ADR 0011](0011-acces-protege.md) protégeait le site par l'authentification HTTP Basic :
le navigateur ouvre une fenêtre de mot de passe. Les réseaux de la banque bloquent cette
fenêtre (ou retirent l'en-tête), donc les employés de BDC ne pouvaient pas entrer.

## Décision
- Le même filtre CloudFront « entrée » sert une **page de connexion** ordinaire
  (`site/public/connexion.html`) à l'adresse demandée quand le visiteur n'a pas le témoin
  d'accès. Aucune fenêtre du navigateur.
- Le visiteur saisit le **code d'accès** (le mot de passe de `SITE_IDENTIFIANTS`, inchangé; le code complet `utilisateur:motdepasse` marche aussi). Le code est décodé avant la comparaison, car le navigateur encode les caractères spéciaux (« ] » devient `%5D`).
  Le formulaire renvoie `?acces=<code>`; s'il est bon, la fonction pose le témoin
  `poc_acces` (30 jours, `Secure`, `HttpOnly`, `SameSite=Lax`) puis redirige vers l'adresse
  propre, sans le code.
- **Lien d'accès** : `https://www.pocbdc.info/?acces=<code>` (ou n'importe quelle page suivie
  de `?acces=<code>`) connecte en un clic. À envoyer seulement aux bonnes personnes.
- Le témoin contient une empreinte SHA-256 du mot de passe, jamais le code. Changer le secret
  `SITE_IDENTIFIANTS` (puis appliquer l'infrastructure) déconnecte tout le monde.
- L'en-tête Basic reste accepté (sans être demandé) pour les scripts, comme le scan nocturne
  « Santé du site ».
- La page de connexion n'utilise ni la police, ni le logo, ni les icônes du kit LEAF, puisqu'elle
  est visible sans code (ADR 0029). Elle est servie avec `Cache-Control: no-store`.
- Le site reste en `noindex`. Les aperçus des PR (`pr-N.apercu.pocbdc.info`) gardent la fenêtre
  Basic pour l'instant.

- **Adresse technique** : le site répond aussi sur l'adresse CloudFront d'Amazon
  (`dxxxx.cloudfront.net`, sortie Terraform `adresse_cloudfront`, affichée dans le résumé du
  workflow « Infrastructure »). Le réseau de la banque coupe la connexion vers pocbdc.info
  (domaine récent, non classé); cette adresse peut passer en attendant que les TI autorisent
  le domaine. On s'y connecte avec le même code (le témoin est propre à chaque adresse).

## Conséquences
- Mise en service : fusionner la PR, puis lancer le workflow « Infrastructure » (apply), qui
  publie la nouvelle fonction CloudFront. Le déploiement du site publie `connexion.html`.
- Un lien d'accès transféré donne l'accès : c'est le compromis accepté pour un prototype.
