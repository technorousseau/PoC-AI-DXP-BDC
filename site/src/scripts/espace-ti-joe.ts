/**
 * Espace Ti-Joe, côté navigateur.
 * Connexion : Cognito (page de connexion hébergée), code d'autorisation + PKCE, sans secret.
 * Le jeton d'identité reste dans sessionStorage (fermé avec l'onglet) et part dans
 * l'en-tête « x-jeton-ti-joe » : l'en-tête Authorization porte déjà le mot de passe du site.
 */
type Etat = 'en_file' | 'en_cours' | 'termine' | 'repondu' | 'pret' | 'publie' | 'refuse' | 'echec' | 'inconnu';
interface Demande {
  numero: number; etat: Etat; texte: string; horodatage: string; demandeur: string;
  message?: string; pr?: number; lienPR?: string; apercu?: string; controles?: 'ok' | 'en_cours' | 'echec';
}
interface Textes {
  connecte: string; restantes: string; aucune: string; chargement: string; approuver: string; confirmer: string;
  apercu: string; pr: string; par: string; vous: string; envoi: string; envoyee: string; publiee: string;
  publication: string; publicationDetail: string; publieeA: string; enLigneVers: string;
  repondre: string; etiquetteReponse: string; envoyerReponse: string; reponseEnvoyee: string;
  etats: Record<Etat, string>; controles: Record<'ok' | 'en_cours' | 'echec', string>; erreurs: Record<string, string>;
}

const racine = document.querySelector<HTMLElement>('[data-espace-ti-joe]');
if (racine) demarrer(racine);

function demarrer(racine: HTMLElement) {
  const T = JSON.parse(racine.dataset.textes ?? '{}') as Textes;
  const langue = racine.dataset.langue === 'en' ? 'en' : 'fr';
  const $ = <E extends Element>(s: string) => racine.querySelector<E>(s)!;
  const statuts = racine.querySelectorAll<HTMLElement>('[data-statut]');
  const liste = $<HTMLUListElement>('[data-liste]');
  const formulaire = $<HTMLFormElement>('[data-formulaire]');
  const retour = location.origin + location.pathname;
  const CLE = 'espace-ti-joe';
  const demandePreparee = new URLSearchParams(location.search).get('demande');
  if (demandePreparee) {
    sessionStorage.setItem(`${CLE}-brouillon`, demandePreparee.slice(0, 2000));
    history.replaceState(null, '', location.pathname);
  }
  let config: { domaine: string; clientId: string } | null = null;
  let minuterie: number | undefined;
  let peutApprouver = false;

  // Le message s'affiche en haut de la page (annoncé aux lecteurs d'écran) et sous le bouton.
  const dire = (m: string) => { statuts.forEach((e) => { e.textContent = m; }); };
  const erreur = (code?: string, http?: number) =>
    dire(`${T.erreurs[code ?? ''] ?? T.erreurs.inconnue}${http ? ` (HTTP ${http})` : ''}`);
  const jeton = () => {
    try {
      const j = JSON.parse(sessionStorage.getItem(CLE) ?? 'null');
      return j && j.expire > Date.now() ? (j.id as string) : null;
    } catch { return null; }
  };
  const afficher = (bloc: 'connecte' | 'deconnecte') => {
    $<HTMLElement>('[data-bloc="connecte"]').hidden = bloc !== 'connecte';
    $<HTMLElement>('[data-bloc="deconnecte"]').hidden = bloc !== 'deconnecte';
  };

  async function api(chemin: string, options: RequestInit = {}) {
    const r = await fetch(`/api/ti-joe/${chemin}`, {
      ...options,
      credentials: 'same-origin',
      headers: { 'content-type': 'application/json', 'x-jeton-ti-joe': jeton() ?? '', ...(options.headers ?? {}) },
    });
    const corps = await r.json().catch(() => ({}));
    if (r.status === 401) { sessionStorage.removeItem(CLE); afficher('deconnecte'); }
    if (!r.ok) {
      console.error(`Espace Ti-Joe : ${options.method ?? 'GET'} ${chemin} -> HTTP ${r.status}`, corps);
      throw Object.assign(new Error(corps.erreur ?? 'inconnue'), { code: corps.erreur ?? 'inconnue', http: r.status });
    }
    return corps;
  }

  const b64url = (o: ArrayBuffer | Uint8Array) =>
    btoa(String.fromCharCode(...new Uint8Array(o as ArrayBuffer))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

  async function connexion() {
    if (!config) return;
    const verificateur = b64url(crypto.getRandomValues(new Uint8Array(48)));
    const etat = b64url(crypto.getRandomValues(new Uint8Array(16)));
    sessionStorage.setItem(`${CLE}-pkce`, JSON.stringify({ verificateur, etat }));
    const defi = b64url(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verificateur)));
    const p = new URLSearchParams({
      response_type: 'code', client_id: config.clientId, redirect_uri: retour, scope: 'openid email',
      code_challenge_method: 'S256', code_challenge: defi, state: etat, lang: langue,
    });
    location.assign(`https://${config.domaine}/oauth2/authorize?${p}`);
  }

  function deconnexion() {
    sessionStorage.removeItem(CLE);
    if (!config) return afficher('deconnecte');
    const p = new URLSearchParams({ client_id: config.clientId, logout_uri: retour });
    location.assign(`https://${config.domaine}/logout?${p}`);
  }

  async function terminerConnexion(params: URLSearchParams) {
    const attendu = JSON.parse(sessionStorage.getItem(`${CLE}-pkce`) ?? 'null');
    sessionStorage.removeItem(`${CLE}-pkce`);
    history.replaceState(null, '', retour);
    if (!config || !attendu || attendu.etat !== params.get('state')) return erreur('connexion');
    const r = await fetch(`https://${config.domaine}/oauth2/token`, {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'authorization_code', client_id: config.clientId, code: params.get('code') ?? '',
        redirect_uri: retour, code_verifier: attendu.verificateur,
      }),
    });
    if (!r.ok) return erreur('connexion');
    const j = await r.json();
    sessionStorage.setItem(CLE, JSON.stringify({ id: j.id_token, expire: Date.now() + (j.expires_in - 60) * 1000 }));
  }

  function element<K extends keyof HTMLElementTagNameMap>(tag: K, texte?: string, classe?: string) {
    const e = document.createElement(tag);
    if (texte) e.textContent = texte;
    if (classe) e.className = classe;
    return e;
  }

  function lien(url: string, texte: string) {
    const a = element('a', texte);
    a.href = url; a.target = '_blank'; a.rel = 'noopener';
    return a;
  }

  function carte(d: Demande) {
    const li = element('li');
    li.append(element('p', `#${d.numero} · ${T.etats[d.etat] ?? d.etat}`, 'espace__etat'));
    const date = new Date(d.horodatage).toLocaleString(langue === 'fr' ? 'fr-CA' : 'en-CA', { dateStyle: 'medium', timeStyle: 'short' });
    li.append(element('p', `${T.par} ${d.demandeur === 'vous' ? T.vous : d.demandeur} · ${date}`, 'espace__meta'));
    li.append(element('p', d.texte, 'espace__texte'));
    if (d.message) li.append(element('p', d.message, 'espace__message'));
    const publieeA = d.etat === 'publie' ? publications()[d.numero] : undefined;
    if (publieeA && Date.now() - publieeA < 30 * 60 * 1000) li.append(avisPublication(d.numero, publieeA));
    const actions = element('div', undefined, 'espace__actions');
    if (d.apercu && d.etat !== 'publie') actions.append(lien(d.apercu, T.apercu));
    if (d.lienPR) actions.append(lien(d.lienPR, T.pr));
    if (d.etat === 'pret' && d.controles) actions.append(element('span', T.controles[d.controles]));
    if (d.etat === 'pret' && peutApprouver) {
      const b = element('button', T.approuver, 'bouton') as HTMLButtonElement;
      b.type = 'button';
      b.disabled = d.controles !== 'ok';
      b.addEventListener('click', async () => {
        if (!confirm(T.confirmer)) return;
        b.disabled = true;
        window.clearTimeout(minuterie); // pas de rafraîchissement qui effacerait l'indicateur
        b.textContent = T.publication;
        b.setAttribute('aria-busy', 'true');
        dire(T.publication);
        // Indicateur bien visible dans la carte même, dès le clic.
        const suivi = element('p', undefined, 'espace__progression');
        suivi.setAttribute('role', 'status');
        suivi.append(element('span', undefined, 'espace__roue'), element('span', T.publicationDetail));
        li.querySelector('.espace__progression')?.remove();
        actions.before(suivi);
        try {
          await api(`demandes/${d.numero}/approuver`, { method: 'POST' });
          memoriserPublication(d.numero);
          dire(T.publiee);
          await rafraichir();
          // Amener la confirmation à l'écran : le message du haut de page peut être hors de vue.
          const avis = liste.querySelector<HTMLElement>(`[data-publiee="${d.numero}"]`);
          avis?.scrollIntoView({ behavior: 'smooth', block: 'center' });
          avis?.focus({ preventScroll: true });
        } catch (e) {
          const code = (e as { code?: string }).code;
          erreur(code);
          suivi.className = 'espace__progression espace__progression--erreur';
          suivi.replaceChildren(element('span', `✗ ${T.erreurs[code ?? ''] ?? T.erreurs.inconnue}`));
          b.textContent = T.approuver; b.removeAttribute('aria-busy'); b.disabled = false;
        }
      });
      actions.append(b);
    }
    if (actions.childElementCount) li.append(actions);
    // Ti-Joe a posé une question (ou a échoué) : la personne répond dans la même conversation.
    if (['repondu', 'echec'].includes(d.etat) && (d.demandeur === 'vous' || peutApprouver)) li.append(formulaireReponse(d));
    return li;
  }

  // Publications faites depuis ce navigateur (30 minutes) : confirmation visible dans la carte.
  function publications(): Record<number, number> {
    try { return JSON.parse(sessionStorage.getItem(`${CLE}-publiees`) ?? '{}'); } catch { return {}; }
  }

  function memoriserPublication(numero: number) {
    try { sessionStorage.setItem(`${CLE}-publiees`, JSON.stringify({ ...publications(), [numero]: Date.now() })); } catch { /* stockage indisponible */ }
  }

  function avisPublication(numero: number, quand: number) {
    const heure = (t: number) => new Date(t).toLocaleTimeString(langue === 'fr' ? 'fr-CA' : 'en-CA', { hour: 'numeric', minute: '2-digit' });
    const avis = element('p', `✓ ${T.publieeA} ${heure(quand)}. ${T.enLigneVers} ${heure(quand + 2 * 60 * 1000)}.`, 'espace__publiee');
    avis.dataset.publiee = String(numero);
    avis.tabIndex = -1;
    return avis;
  }

  function formulaireReponse(d: Demande) {
    const details = element('details', undefined, 'espace__reponse-bloc');
    details.append(element('summary', T.repondre));
    const f = element('form', undefined, 'espace__reponse');
    const id = `reponse-${d.numero}`;
    const etiquette = element('label', T.etiquetteReponse) as HTMLLabelElement;
    etiquette.htmlFor = id;
    const champ = element('textarea') as HTMLTextAreaElement;
    champ.id = id; champ.rows = 4; champ.required = true; champ.minLength = 2; champ.maxLength = 2000;
    const bouton = element('button', T.envoyerReponse, 'bouton') as HTMLButtonElement;
    bouton.type = 'submit';
    f.append(etiquette, champ, bouton);
    f.addEventListener('submit', async (ev) => {
      ev.preventDefault();
      bouton.disabled = true;
      dire(T.envoi);
      try {
        await api(`demandes/${d.numero}/repondre`, { method: 'POST', body: JSON.stringify({ texte: champ.value, langue }) });
        dire(T.reponseEnvoyee);
        await chargerCompte();
        await rafraichir();
      } catch (e) { const x = e as { code?: string; http?: number }; erreur(x.code, x.http); bouton.disabled = false; }
    });
    details.append(f);
    return details;
  }

  async function rafraichir() {
    window.clearTimeout(minuterie);
    try {
      const { demandes } = (await api('demandes')) as { demandes: Demande[] };
      liste.replaceChildren(...(demandes.length ? demandes.map(carte) : [element('li', T.aucune)]));
      // Suivi automatique tant qu'une demande avance encore.
      if (demandes.some((d) => ['en_file', 'en_cours', 'termine'].includes(d.etat) || (d.etat === 'pret' && d.controles === 'en_cours'))) {
        minuterie = window.setTimeout(rafraichir, 20000);
      }
    } catch (e) { erreur((e as { code?: string }).code); }
  }

  formulaire.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const champ = formulaire.elements.namedItem('texte') as HTMLTextAreaElement;
    const bouton = formulaire.querySelector('button')!;
    bouton.disabled = true;
    dire(T.envoi);
    try {
      await api('demandes', { method: 'POST', body: JSON.stringify({ texte: champ.value, langue }) });
      champ.value = '';
      dire(T.envoyee);
      await chargerCompte();
      await rafraichir();
    } catch (e) { const x = e as { code?: string; http?: number }; erreur(x.code, x.http); }
    bouton.disabled = false;
  });

  async function chargerCompte() {
    const moi = await api('moi');
    peutApprouver = moi.peutApprouver;
    $<HTMLElement>('[data-compte]').textContent = `${T.connecte} : ${moi.courriel} · ${moi.restantes}/${moi.quota} ${T.restantes}`;
    formulaire.hidden = !moi.peutDemander;
    $<HTMLElement>('[data-lecture-seule]').hidden = moi.peutDemander;
    // Demande préparée ailleurs sur le site (ex. Médiathèque : point focal), gardée pendant la connexion.
    const brouillon = sessionStorage.getItem(`${CLE}-brouillon`);
    const champ = formulaire.elements.namedItem('texte') as HTMLTextAreaElement | null;
    if (brouillon && champ && moi.peutDemander && !champ.value) {
      champ.value = brouillon;
      sessionStorage.removeItem(`${CLE}-brouillon`);
    }
  }

  racine.querySelector('[data-action="connexion"]')?.addEventListener('click', connexion);
  racine.querySelector('[data-action="deconnexion"]')?.addEventListener('click', deconnexion);

  (async () => {
    try {
      config = await (await fetch('/api/ti-joe/config', { credentials: 'same-origin' })).json();
    } catch { config = null; }
    const params = new URLSearchParams(location.search);
    if (params.has('code')) await terminerConnexion(params);
    if (!jeton()) return afficher('deconnecte');
    afficher('connecte');
    liste.replaceChildren(element('li', T.chargement));
    try { await chargerCompte(); await rafraichir(); } catch (e) { erreur((e as { code?: string }).code); }
  })();
}

export {};
