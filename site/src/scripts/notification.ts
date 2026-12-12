// Notifications (« toasts ») selon la fiche LEAF (ADR 0032) : une seule à la fois, fermeture
// automatique selon la longueur (5 s pour une ligne, 7,5 s pour deux, 10 s pour trois lignes ou
// avec une action), en pause pendant le survol ou le focus. L'action doit aussi exister ailleurs.
type Action = { texte: string; url: string };

const racine = document.querySelector<HTMLElement>('[data-notification]');
let minuterie: number | undefined;
let reste = 0;
let debut = 0;

function duree(message: string, action?: Action): number {
  if (action) return 10000;
  const lignes = Math.ceil(message.length / 45);
  return lignes <= 1 ? 5000 : lignes === 2 ? 7500 : 10000;
}

function cacher() {
  const boite = racine?.querySelector<HTMLElement>('.notification__boite');
  if (boite) boite.hidden = true;
}

function demarrer(ms: number) {
  window.clearTimeout(minuterie);
  reste = ms;
  debut = Date.now();
  minuterie = window.setTimeout(cacher, ms);
}

export function afficherNotification(message: string, action?: Action) {
  if (!racine) return;
  const boite = racine.querySelector<HTMLElement>('.notification__boite')!;
  const texte = racine.querySelector<HTMLElement>('[data-notification-texte]')!;
  boite.hidden = true; // remplace la précédente : une seule à la fois
  texte.textContent = message;
  // Le lien d'action est créé seulement s'il y en a un (pas de lien vide dans la page).
  boite.querySelector('.notification__action')?.remove();
  if (action) {
    const lien = document.createElement('a');
    lien.className = 'notification__action';
    lien.textContent = action.texte;
    lien.href = action.url;
    boite.append(lien);
  }
  // Petit délai pour que le changement soit bien annoncé par la région aria-live.
  window.setTimeout(() => { boite.hidden = false; demarrer(duree(message, action)); }, 50);
}

if (racine) {
  const pause = () => { window.clearTimeout(minuterie); reste -= Date.now() - debut; };
  const reprise = () => { if (!racine.querySelector<HTMLElement>('.notification__boite')!.hidden) demarrer(Math.max(reste, 2000)); };
  racine.addEventListener('mouseenter', pause, true);
  racine.addEventListener('mouseleave', reprise, true);
  racine.addEventListener('focusin', pause);
  racine.addEventListener('focusout', reprise);
  // Les autres scripts (ex. merci.ts) passent par cet événement pour éviter un ordre de chargement.
  window.addEventListener('poc:notification', (e) => {
    const { message, action } = (e as CustomEvent<{ message: string; action?: Action }>).detail;
    afficherNotification(message, action);
  });
  const enAttente = (window as unknown as { pocNotification?: { message: string; action?: Action } }).pocNotification;
  if (enAttente) afficherNotification(enAttente.message, enAttente.action);
}
