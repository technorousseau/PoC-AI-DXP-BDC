# Accessibilité

Mis à jour le 3 décembre 2026.

## Niveau visé

**WCAG 2.1 niveau AA**, le niveau exigé pour les sites du gouvernement du Canada (Norme sur
l'accessibilité des sites Web) et repris par la norme CAN/ASC-EN 301 549. Les règles
automatisables du niveau **WCAG 2.2 AA** sont aussi vérifiées.

## Ce qui est vérifié automatiquement (à chaque PR, bloquant)

| Contrôle | Outil | Seuil |
|---|---|---|
| Toutes les pages générées, bandeau des témoins affiché | axe-core (`site/tests/a11y.mjs`), règles WCAG 2.0, 2.1 et 2.2 A/AA | aucune violation grave ou critique |
| Pages témoins FR et EN | Lighthouse (`site/lighthouserc.json`) | score accessibilité ≥ 95 |
| Contenu | `npm run test:content` | `alt` sur chaque image, aucun saut de niveau de titre |

Résultat au 3 décembre 2026 : **0 violation automatique sur les 18 pages** (WCAG 2.0 à 2.2,
A et AA, plus les bonnes pratiques d'axe).

Écarts corrigés lors de la mesure du 3 décembre 2026 :

- le champ de recherche n'avait qu'une infobulle comme nom : il a maintenant une étiquette
  visible reliée (critère 3.3.2);
- le texte secondaire (`--poc-color-text-secondary`) passait à 4,17:1 sur fond gris pâle :
  il est assombri à `#5f6f79` (≥ 4,5:1 partout, critère 1.4.3);
- le test axe ne voyait pas le bandeau des témoins (masqué aux robots) : il est maintenant
  audité, après la fin de son apparition en fondu.

Contrastes des jetons principaux : texte 13,7:1; texte secondaire ≥ 4,8:1; boutons rouges
4,5:1; bordure des champs 3,0:1; contour de focus 4,1:1.

## Ce qu'aucun outil ne garantit

Les outils automatiques détectent environ le tiers des problèmes d'accessibilité. Une
conformité WCAG 2.1 AA ne peut être **déclarée** qu'après un audit manuel :

- navigation complète au clavier (ordre, focus visible, pas de piège, menu, bandeau, formulaires);
  le test axe audite aussi chaque méga-menu du menu principal ouvert, sur grand écran et dans le
  panneau « Menu » des petits écrans ([ADR 0028](adr/0028-menu-sur-2-lignes.md));
- lecteurs d'écran : NVDA + Firefox (Windows) et VoiceOver + Safari (macOS, iOS);
- zoom à 200 % et affichage à 320 px de large sans perte de contenu (1.4.4, 1.4.10);
- contrastes sur les images et les dégradés, qu'axe marque « à vérifier »;
- textes alternatifs pertinents, liens compréhensibles hors contexte, messages d'erreur des formulaires;
- outils tiers chargés après consentement (Formbricks, Clarity) et l'Espace Ti-Joe.

Cet audit est inscrit dans les [accès et informations en attente](acces-en-attente.md).
Ti-Joe applique les mêmes règles à chaque contenu (compétence `verifier-conformite`).
