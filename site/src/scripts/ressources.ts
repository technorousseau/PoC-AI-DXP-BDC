/**
 * Section Ressources (ADR 0023) : filtres de l'accueil et mesure GA4 (après consentement).
 * Événements (tous préfixés « ressource_ », une seule balise GTM les envoie à GA4) :
 *  - ressource_lue : le visiteur a atteint la fin du texte (une fois par page);
 *  - ressource_telechargee : clic sur un fichier à télécharger;
 *  - ressource_avis : réponse à « Cette ressource vous a-t-elle aidé? »;
 *  - ressource_filtre : filtre utilisé sur l'accueil Ressources.
 * ressource_inscription (formulaire envoyé depuis une ressource) part de merci.ts.
 */
import { mesurer } from './mesure';
import { declencherSondage } from './sondages';

const fiche = document.querySelector<HTMLElement>('[data-ressource]');
const contexte = fiche ? { ressource: fiche.dataset.ressource, type_ressource: fiche.dataset.typeRessource, sujet: fiche.dataset.sujet } : {};

// Lecture : la fin du texte de la ressource devient visible.
const fin = document.querySelector('[data-fin-ressource]');
if (fiche && fin && 'IntersectionObserver' in window && !fiche.dataset.lectureSuivie) {
  fiche.dataset.lectureSuivie = '1';
  const debut = performance.now();
  const obs = new IntersectionObserver((entrees) => {
    if (!entrees.some((e) => e.isIntersecting)) return;
    obs.disconnect();
    mesurer({ event: 'ressource_lue', ...contexte, secondes: Math.round((performance.now() - debut) / 1000) });
  });
  obs.observe(fin);
}

// Téléchargements (liens marqués data-telechargement, y compris après un formulaire).
if (!document.documentElement.dataset.telechargementsSuivis) {
  document.documentElement.dataset.telechargementsSuivis = '1';
  document.addEventListener('click', (e) => {
    const a = (e.target as Element).closest<HTMLAnchorElement>('a[data-telechargement]');
    if (a) mesurer({ event: 'ressource_telechargee', ...contexte, fichier: a.pathname.split('/').pop() });
  });
}

// Avis Oui / Non.
for (const avis of document.querySelectorAll<HTMLElement>('[data-avis]:not([data-pret])')) {
  avis.dataset.pret = '1';
  avis.addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLButtonElement>('button[data-reponse]');
    if (!b) return;
    const reponse = b.dataset.reponse as 'oui' | 'non';
    for (const x of avis.querySelectorAll<HTMLButtonElement>('button[data-reponse]')) {
      x.setAttribute('aria-pressed', String(x === b));
      x.disabled = true;
    }
    avis.querySelector<HTMLElement>(`[data-merci-${reponse}]`)!.hidden = false;
    mesurer({ event: 'ressource_avis', ...contexte, reponse });
    if (reponse === 'non') declencherSondage('ressource-avis-non');
  });
}

// Filtres de l'accueil Ressources.
for (const liste of document.querySelectorAll<HTMLElement>('[data-liste-ressources]:not([data-pret])')) {
  liste.dataset.pret = '1';
  const form = liste.querySelector<HTMLFormElement>('[data-filtres]')!;
  const compte = liste.querySelector<HTMLElement>('[data-compte]')!;
  const libelles = JSON.parse(compte.dataset.libelles!);
  const cartes = [...liste.querySelectorAll<HTMLElement>('[data-sujet][data-type]')];
  const sujet = form.elements.namedItem('sujet') as HTMLSelectElement;
  const type = form.elements.namedItem('type') as HTMLSelectElement;
  const params = new URLSearchParams(location.search);
  const choisir = (select: HTMLSelectElement, v: string | null) => {
    if (v && [...select.options].some((o) => o.value === v)) select.value = v;
  };
  choisir(sujet, params.get('sujet'));
  choisir(type, params.get('type'));

  const appliquer = (annoncer: boolean) => {
    let n = 0;
    for (const c of cartes) {
      const visible = (!sujet.value || c.dataset.sujet === sujet.value) && (!type.value || c.dataset.type === type.value);
      c.hidden = !visible;
      if (visible) n++;
    }
    const texte = n === 0 ? libelles.zero : n === 1 ? libelles.un : libelles.plusieurs.replace('{n}', String(n));
    if (annoncer || compte.textContent !== texte) compte.textContent = texte;
    const url = new URL(location.href);
    for (const [k, s] of [['sujet', sujet], ['type', type]] as const) {
      if (s.value) url.searchParams.set(k, s.value);
      else url.searchParams.delete(k);
    }
    history.replaceState(null, '', url);
  };
  form.addEventListener('change', () => {
    appliquer(true);
    mesurer({ event: 'ressource_filtre', sujet: sujet.value || 'tous', type_ressource: type.value || 'tous' });
  });
  form.addEventListener('reset', () => setTimeout(() => appliquer(true)));
  form.addEventListener('submit', (e) => e.preventDefault());
  form.hidden = false;
  appliquer(false);
}
