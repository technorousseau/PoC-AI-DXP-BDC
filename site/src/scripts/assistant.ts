/**
 * Assistant du site, côté navigateur (ADR 0019).
 * L'historique de la conversation reste en mémoire dans la page : rien n'est conservé dans le
 * navigateur ni envoyé à l'analytique (seul l'événement « assistant_question », sans texte).
 */
interface Textes {
  ouvrir: string; titre: string; fermer: string; accueil: string; etiquette: string; envoyer: string; attente: string;
  avis: string; sources: string; vous: string; assistant: string; erreur: string; trop_long: string;
}
interface Message { role: 'user' | 'assistant'; texte: string }
interface Reponse { reponse?: string; sources?: { titre: string; url: string }[]; erreur?: string }

const racine = document.querySelector<HTMLElement>('[data-assistant]');
if (racine) demarrer(racine);

function demarrer(racine: HTMLElement) {
  const T = JSON.parse(racine.dataset.textes ?? '{}') as Textes;
  const langue = racine.dataset.langue === 'en' ? 'en' : 'fr';
  const ouvrir = racine.querySelector<HTMLButtonElement>('[data-ouvrir]')!;
  const fermer = racine.querySelector<HTMLButtonElement>('[data-fermer]')!;
  const panneau = racine.querySelector<HTMLElement>('#assistant-panneau')!;
  const fil = racine.querySelector<HTMLElement>('[data-fil]')!;
  const formulaire = racine.querySelector<HTMLFormElement>('[data-formulaire]')!;
  const champ = formulaire.querySelector<HTMLTextAreaElement>('textarea')!;
  const bouton = formulaire.querySelector<HTMLButtonElement>('button[type="submit"]')!;
  const historique: Message[] = [];

  const basculer = (visible: boolean) => {
    panneau.hidden = !visible;
    ouvrir.setAttribute('aria-expanded', String(visible));
    if (visible) champ.focus();
    else ouvrir.focus();
  };
  ouvrir.addEventListener('click', () => basculer(panneau.hidden !== false));
  fermer.addEventListener('click', () => basculer(false));
  racine.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !panneau.hidden) basculer(false);
  });
  champ.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      formulaire.requestSubmit();
    }
  });

  const ajouter = (classe: string, texte: string, etiquette: string) => {
    const p = document.createElement('p');
    p.className = `assistant__message assistant__message--${classe}`;
    const lecteur = document.createElement('span');
    lecteur.className = 'visuellement-cache';
    lecteur.textContent = `${etiquette} : `;
    p.append(lecteur, document.createTextNode(texte));
    fil.append(p);
    fil.scrollTop = fil.scrollHeight;
    return p;
  };

  formulaire.addEventListener('submit', async (e) => {
    e.preventDefault();
    const question = champ.value.trim();
    if (!question || bouton.disabled) return;
    if (question.length > 600) {
      ajouter('assistant', T.trop_long, T.assistant);
      return;
    }
    ajouter('vous', question, T.vous);
    champ.value = '';
    bouton.disabled = true;
    const attente = ajouter('attente', T.attente, T.assistant);
    (window as unknown as { dataLayer?: object[] }).dataLayer?.push({ event: 'assistant_question', langue });
    let r: Reponse = {};
    try {
      const rep = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ question, langue, historique }),
      });
      r = (await rep.json().catch(() => ({}))) as Reponse;
      if (!rep.ok && !r.reponse) r = { reponse: T.erreur };
    } catch {
      r = { reponse: T.erreur };
    }
    attente.remove();
    const texte = r.reponse ?? T.erreur;
    const p = ajouter('assistant', texte, T.assistant);
    if (r.sources?.length) {
      const liste = document.createElement('ul');
      liste.className = 'assistant__sources';
      liste.setAttribute('aria-label', T.sources);
      for (const s of r.sources) {
        // Seuls les liens internes au site sont affichés.
        if (!/^\/(fr|en)\//.test(s.url)) continue;
        const li = document.createElement('li');
        const a = document.createElement('a');
        a.href = s.url;
        a.textContent = s.titre;
        li.append(a);
        liste.append(li);
      }
      if (liste.children.length) p.append(liste);
    }
    if (!r.erreur) historique.push({ role: 'user', texte: question }, { role: 'assistant', texte });
    bouton.disabled = false;
    champ.focus();
  });
}

export {};
