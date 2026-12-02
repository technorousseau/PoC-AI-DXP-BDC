# Démarrer en local

Prérequis : Node.js 22.

```bash
cd site
npm ci
npm run dev          # http://localhost:4321/fr/a-propos/
```

Vérifications avant une PR :

```bash
npx astro check      # types + schéma du contenu
npm run build        # site statique + index Pagefind dans dist/
npm run test:content # langues officielles, noindex, GTM, consentement
npx playwright install chromium && npm run test:a11y   # WCAG 2.1 AA
```

Note : le bandeau de consentement ne s'affiche pas aux navigateurs automatisés (option
`hideFromBots`). Ouvrez le site dans un vrai navigateur pour le voir.
