// Après l'envoi d'un formulaire HTML classique, l'API renvoie vers la page avec
// « ?merci=<type> » : on affiche la confirmation du bon formulaire et on y place le focus
// (annoncée par les lecteurs d'écran grâce à role="status").
import { mesurer } from './mesure';

const type = new URLSearchParams(location.search).get('merci');
if (type) {
  // Conversion pour GA4 et les tests A/B : « #formulaire-<campagne> » nomme la campagne.
  const campagne = location.hash.startsWith('#formulaire-') ? location.hash.slice(12) : undefined;
  mesurer({ event: 'formulaire_envoye', type_formulaire: type, ...(campagne ? { campagne } : {}) });
  // Inscription depuis une ressource (ADR 0023) : guide demandé ou infolettre.
  const fiche = document.querySelector<HTMLElement>('[data-ressource]');
  if (fiche) mesurer({ event: 'ressource_inscription', ressource: fiche.dataset.ressource, type_ressource: fiche.dataset.typeRessource, sujet: fiche.dataset.sujet, type_formulaire: type });
  // Notification brève (fiche LEAF « Notifications », ADR 0032) : nom + verbe, sans point.
  const fr = document.documentElement.lang.startsWith('fr');
  const textes: Record<string, [string, string]> = {
    infolettre: ['Inscription enregistrée', 'Subscription saved'],
    campagne: ['Demande envoyée', 'Request sent'],
    demande: ['Demande envoyée', 'Request sent'],
  };
  const t = textes[type];
  if (t) {
    const detail = { message: fr ? t[0] : t[1] };
    (window as unknown as { pocNotification?: typeof detail }).pocNotification = detail;
    window.dispatchEvent(new CustomEvent('poc:notification', { detail }));
  }
  const message = document.querySelector<HTMLElement>(`[data-merci="${CSS.escape(type)}"]`);
  if (message) {
    message.hidden = false;
    message.focus();
  }
}
