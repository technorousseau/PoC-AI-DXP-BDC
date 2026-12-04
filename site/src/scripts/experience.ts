/**
 * Test A/B (ADR 0004). La fonction CloudFront a déjà choisi la variante avant d'envoyer la
 * page (aucun scintillement). Ici, on rend ce choix collant pour les prochaines visites
 * (témoin fonctionnel « bdc_ab_<test> » qui ne contient que a ou b, aucun identifiant) et on
 * signale l'exposition à GA4 pour GrowthBook, seulement après consentement.
 */
import { mesurer } from './mesure';

const racine = document.documentElement;
const cle = racine.dataset.experience;
const variante = racine.dataset.variante;
if (cle && (variante === 'a' || variante === 'b')) {
  document.cookie = `bdc_ab_${cle}=${variante}; Max-Age=${60 * 60 * 24 * 30}; Path=/; Secure; SameSite=Lax`;
  // GrowthBook lit « experiment_viewed » : variation 0 = A (contrôle), 1 = B.
  mesurer({ event: 'experiment_viewed', experiment_id: cle, variation_id: variante === 'a' ? '0' : '1' });
}
