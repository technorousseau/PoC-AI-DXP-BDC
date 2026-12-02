# PoC bdc.ca agentique, propulsé par Claude

Prototype qui démontre qu'un agent IA (**Ti-Joe Connaissant**, propulsé par Claude) peut
maintenir et améliorer le site marketing de BDC à faible coût, en remplaçant la pile DXP
(Optimizely, Salesforce, Eloqua, Tealium, Qualtrics, Digizuite) par un site statique, des
outils gratuits ou libres et un hébergement AWS d'environ 15 $ US par mois.

> Prototype interne non officiel. Contenu reproduit de bdc.ca à des fins de démonstration.

| Dossier | Contenu |
|---|---|
| `site/` | Site Astro FR/EN (gabarits, modules, contenu, tests) |
| `infra/` | Terraform AWS ca-central-1 et Lambda des formulaires |
| `.claude/skills/` | Compétences de Ti-Joe |
| `.github/workflows/` | Contrôles qualité, déploiement, déclencheur `@ti-joe`, rapport de coûts |
| `docs/` | Documentation en français : [commencer ici](docs/README.md) |

Démarrage rapide : `cd site && npm ci && npm run dev`, puis
http://localhost:4321/fr/a-propos/.
