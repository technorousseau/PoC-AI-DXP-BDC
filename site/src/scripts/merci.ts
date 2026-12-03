// Après l'envoi d'un formulaire HTML classique, l'API renvoie vers la page avec
// « ?merci=<type> » : on affiche la confirmation du bon formulaire et on y place le focus
// (annoncée par les lecteurs d'écran grâce à role="status").
const type = new URLSearchParams(location.search).get('merci');
if (type) {
  const message = document.querySelector<HTMLElement>(`[data-merci="${CSS.escape(type)}"]`);
  if (message) {
    message.hidden = false;
    message.focus();
  }
}
