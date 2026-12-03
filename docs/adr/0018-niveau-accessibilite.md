# 0018. Niveau d'accessibilité visé : WCAG 2.1 AA

- Statut : Accepté
- Date : 2026-12-03
- Décideur : Martin

## Contexte
Martin demande quel niveau d'accessibilité le site atteint et s'il peut être garanti.

## Décision
- Cible : **WCAG 2.1 AA** (exigence du gouvernement du Canada), avec les règles
  automatisables de WCAG 2.2 AA en plus.
- Contrôle automatique bloquant à chaque PR : axe-core sur toutes les pages, bandeau des
  témoins compris; Lighthouse ≥ 95.
- La conformité n'est déclarée qu'après un audit manuel (clavier, lecteurs d'écran, zoom,
  contrastes sur images). Détail : [`docs/accessibilite.md`](../accessibilite.md).

## Conséquences
- Aucun contenu ni module ne peut être publié avec une violation grave détectable.
- Le PoC ne promet pas une conformité certifiée tant que l'audit manuel n'est pas fait.
