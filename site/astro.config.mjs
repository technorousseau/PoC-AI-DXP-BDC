// Configuration Astro du PoC bdc.ca agentique.
// Le site est 100 % statique : aucune page n'a besoin d'un serveur.
import { defineConfig } from 'astro/config';
import typographie from './integrations/typographie.mjs';

export default defineConfig({
  site: 'https://www.pocbdc.info',
  trailingSlash: 'always',
  build: { format: 'directory', inlineStylesheets: 'auto' },
  image: { responsiveStyles: true },
  // Pas de prefetch ni de JavaScript client par défaut : meilleur INP/LCP.
  prefetch: false,
  // Adresse courte à partager : /ti-joe/ mène à l'Espace Ti-Joe en français.
  redirects: { '/ti-joe': '/fr/ti-joe/' },
  // Normes de contenu BDC.ca (insécables, ponctuation, liens externes) : docs/normes-contenu.md.
  integrations: [typographie()],
});
