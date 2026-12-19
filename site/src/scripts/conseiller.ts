/**
 * Conseiller humain dans le panneau de l'assistant (ADR 0034).
 *
 * 1. À la première ouverture du panneau, demande à /api/conseiller si des conseillers sont en
 *    ligne : la règle (lundi au vendredi, 8 h à 16 h) s'applique à l'heure locale de la province
 *    du visiteur, déduite de son adresse IP par CloudFront. Rien n'est stocké.
 * 2. Ouvert : bouton « Parler à un conseiller ». Le clic charge le clavardage gratuit de HubSpot,
 *    intégré dans le panneau (pas de deuxième bulle). Le code HubSpot n'est jamais chargé avant ce
 *    clic; sans consentement « analytique », le suivi HubSpot est désactivé (doNotTrack).
 * 3. Fermé : heures d'ouverture de la région et prochaine ouverture; l'assistant IA reste là.
 *
 * Démonstration : ?region=CA-AB simule une province, ?conseiller=ouvert|ferme force l'état.
 */
import { acceptedCategory } from 'vanilla-cookieconsent';

interface Horaire {
  ouvert: boolean; province: string | null; fuseau: string; heureLocale: string;
  heures: { fr: string; en: string }; prochaine: { fr: string; en: string } | null;
}
interface HubSpotWidget {
  load: (o?: { widgetOpen?: boolean }) => void; remove: () => void; status: () => { loaded: boolean };
  on: (evenement: string, f: (p: unknown) => void) => void;
}
declare global {
  interface Window {
    hsConversationsSettings?: Record<string, unknown>;
    hsConversationsOnReady?: (() => void)[];
    HubSpotConversations?: { widget: HubSpotWidget };
    _hsq?: unknown[];
  }
}

const racine = document.querySelector<HTMLElement>('[data-assistant]');
if (racine) demarrer(racine);

function demarrer(racine: HTMLElement) {
  const T = JSON.parse(racine.dataset.textes ?? '{}') as Record<string, string>;
  const langue = racine.dataset.langue === 'en' ? 'en' : 'fr';
  const script = racine.dataset.hubspot ?? '';
  const ouvrirPanneau = racine.querySelector<HTMLButtonElement>('[data-ouvrir]')!;
  const bandeau = racine.querySelector<HTMLElement>('[data-conseiller]')!;
  const etat = racine.querySelector<HTMLElement>('[data-conseiller-etat]')!;
  const bouton = racine.querySelector<HTMLButtonElement>('[data-conseiller-ouvrir]')!;
  const humain = racine.querySelector<HTMLElement>('[data-humain]')!;
  const retour = racine.querySelector<HTMLButtonElement>('[data-humain-retour]')!;
  const titre = racine.querySelector<HTMLElement>('[data-humain-titre]')!;
  const etatHumain = racine.querySelector<HTMLElement>('[data-humain-etat]')!;
  const fil = racine.querySelector<HTMLElement>('[data-fil]')!;
  const formulaire = racine.querySelector<HTMLFormElement>('[data-formulaire]')!;
  let horaire: Horaire | null = null;
  let demande = false;
  let charge = false;

  const page = new URLSearchParams(location.search);
  const params = new URLSearchParams();
  if (page.get('region')) params.set('region', page.get('region')!);
  const force = page.get('conseiller');
  if (force === 'ouvert' || force === 'ferme') params.set('forcer', force);

  const afficher = (h: Horaire) => {
    horaire = h;
    bandeau.hidden = false;
    bandeau.classList.toggle('assistant__conseiller--ouvert', h.ouvert);
    if (h.ouvert) {
      etat.textContent = T.c_ouvert.replace('{heures}', h.heures[langue]);
      bouton.hidden = false;
    } else {
      etat.textContent = T.c_ferme.replace('{heures}', h.heures[langue]).replace('{prochaine}', h.prochaine?.[langue] ?? '');
      bouton.hidden = true;
    }
  };

  // Interrogée une seule fois, à la première ouverture du panneau (aucun appel sur les autres pages).
  ouvrirPanneau.addEventListener('click', async () => {
    if (demande) return;
    demande = true;
    try {
      const r = await fetch(`/api/conseiller${params.size ? `?${params}` : ''}`, { headers: { accept: 'application/json' } });
      if (r.ok) afficher((await r.json()) as Horaire);
    } catch { /* API indisponible (ex. développement local) : pas de bandeau */ }
  });

  const modeHumain = (actif: boolean) => {
    humain.hidden = !actif;
    fil.hidden = actif;
    formulaire.hidden = actif;
    bandeau.hidden = actif || !horaire;
    if (actif) titre.focus();
    else bouton.focus();
  };

  bouton.addEventListener('click', () => {
    modeHumain(true);
    (window.dataLayer ??= []).push({ event: 'conseiller_ouverture', langue, province: horaire?.province ?? 'inconnue' });
    if (charge) {
      window.HubSpotConversations?.widget.load();
      return;
    }
    charge = true;
    chargerHubSpot();
  });
  retour.addEventListener('click', () => {
    window.HubSpotConversations?.widget.remove();
    modeHumain(false);
  });

  function chargerHubSpot() {
    etatHumain.textContent = T.c_chargement;
    // La région est ajoutée à l'adresse de la page : HubSpot l'affiche au conseiller dans la
    // conversation, ce qui permet de la confier au bon centre (règles de routage HubSpot).
    if (horaire?.province) {
      const url = new URL(location.href);
      url.searchParams.set('region_conseiller', horaire.province);
      history.replaceState(history.state, '', url);
    }
    window.hsConversationsSettings = {
      loadImmediately: false,
      inlineEmbedSelector: '#assistant-conseiller-clavardage',
      enableWidgetCookieBanner: false,
      disableAttachment: true,
    };
    window._hsq = window._hsq ?? [];
    if (!acceptedCategory('analytique')) window._hsq.push(['doNotTrack']);
    const delai = window.setTimeout(() => { etatHumain.textContent = T.c_indisponible; }, 12000);
    const pret = () => {
      const w = window.HubSpotConversations!.widget;
      w.on('widgetLoaded', () => {
        window.clearTimeout(delai);
        etatHumain.textContent = '';
      });
      w.load();
    };
    window.hsConversationsOnReady = [pret];
    const s = document.createElement('script');
    s.src = script;
    s.async = true;
    s.id = 'hs-script-loader';
    s.onerror = () => {
      window.clearTimeout(delai);
      etatHumain.textContent = T.c_indisponible;
    };
    document.body.append(s);
  }
}

export {};
