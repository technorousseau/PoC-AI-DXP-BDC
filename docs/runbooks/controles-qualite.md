# Contrôles qualité (bloquants)

Workflow `.github/workflows/qualite.yml`, sur chaque PR et chaque fusion dans `main`.

| Contrôle | Outil | Seuil bloquant |
|---|---|---|
| Types et schéma du contenu | `astro check` + schéma Zod | aucune erreur |
| Build | Astro + Pagefind | réussi |
| Langues officielles, noindex, GTM, consentement, texte de remplissage, pages A et B des tests A/B | `tests/content.mjs` | aucun problème |
| SEO et GEO : titre, description, H1, canonique, hreflang, Open Graph, données structurées, date, plan du site, `llms.txt` | `tests/seo-geo.mjs` ([détail](../seo-geo.md)) | aucune erreur (les recommandations vont au tableau de bord) |
| Accessibilité WCAG 2.1 AA (+ règles 2.2 AA), bandeau des témoins compris | axe-core (`tests/a11y.mjs`) | aucune violation grave ou critique ([détail](../accessibilite.md)) |
| Core Web Vitals (laboratoire) et audits SEO | Lighthouse CI (`lighthouserc.json`) | perf ≥ 90, a11y ≥ 95, LCP ≤ 2,5 s, CLS ≤ 0,1, TBT ≤ 200 ms; titre, description, hreflang, canonique, texte des liens réussis |
| Liens internes | lychee (hors ligne, sauf `/api/` servi par la Lambda) | aucun lien brisé |
| Liens externes | lychee | informatif seulement |
| Infrastructure | `terraform fmt` + `validate` | réussi |
| API de l'Espace Ti-Joe | `node --test infra/lambda/espace-ti-joe/test.mjs` (jeton Cognito, suivi de Ti-Joe, contrôles) | réussi |
| Fonction CloudFront « entrée » | `node --test infra/terraform/fonctions/entree.test.mjs` (mot de passe, personnalisation, tests A/B) | réussi |
| Fonction CloudFront | pas de `await` dans les arguments d'un appel (refusé par le moteur cloudfront-js-2.0, erreur 503) | réussi |

Mesure du 2 décembre 2026 sur `/fr/a-propos/` : performance 100, accessibilité 100,
LCP 0,4 s, CLS 0, TBT 0 ms. Le TBT sert d'indicateur de laboratoire pour l'INP; l'INP réel
sera mesuré avec GA4 (web-vitals) une fois le site en ligne.

À venir : relecture linguistique (LanguageTool) et régression visuelle (Playwright).

Le même contrôle tourne chaque nuit sur le site en ligne : voir [Santé du site](sante-du-site.md).
