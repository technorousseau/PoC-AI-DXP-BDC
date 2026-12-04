/**
 * Mesure respectueuse du consentement (Loi 25) : un événement poussé avant le choix du
 * visiteur attend dans une file; il part vers GTM seulement si la mesure d'audience est
 * acceptée, et il est oublié sinon. L'état vit sur window pour être partagé entre scripts.
 */
type Evenement = Record<string, unknown> & { event: string };
interface EtatMesure { accorde: boolean; attente: Evenement[] }

declare global {
  interface Window { dataLayer: unknown[]; __mesure?: EtatMesure }
}

function etat(): EtatMesure {
  window.dataLayer = window.dataLayer || [];
  return (window.__mesure ??= { accorde: false, attente: [] });
}

export function mesurer(e: Evenement) {
  const s = etat();
  if (s.accorde) window.dataLayer.push(e);
  else s.attente.push(e);
}

/** Appelé par le bandeau de consentement à chaque choix (et à chaque page si déjà fait). */
export function consentementMesure(accorde: boolean) {
  const s = etat();
  s.accorde = accorde;
  if (accorde) for (const e of s.attente.splice(0)) window.dataLayer.push(e);
}
