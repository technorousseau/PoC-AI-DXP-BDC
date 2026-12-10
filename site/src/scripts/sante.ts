/**
 * Tableau de bord « Santé du site » (ADR 0027) : lit le dernier rapport du scan et l'affiche.
 * Aucune donnée personnelle : le rapport ne contient que des adresses de pages et des règles.
 */
type Categorie = 'accessibilite' | 'seo' | 'geo' | 'performance' | 'liens';
interface Probleme { page: string; categorie: Categorie; niveau: 'erreur' | 'avertissement'; regle: string; fr: string; en: string }
interface Rapport { date: string; pages: number; scores: Record<Categorie, number | null>; problemes: Probleme[] }
interface Point { date: string; scores: Record<Categorie, number | null> }
interface Textes {
  langue: 'fr' | 'en'; aucun: string; dernier: string; pages: string; sur100: string; nd: string;
  etats: Record<'bon' | 'surveiller' | 'corriger', string>; categories: Record<Categorie, string>;
  aucunProbleme: string; colPage: string; colCategorie: string; colProbleme: string; colAction: string;
  demander: string; demanderAide: string; site: string; colDate: string; tendanceStable: string; tendanceSuffixe: string; demandeModele: string;
}

const racine = document.querySelector<HTMLElement>('[data-sante]');
if (racine) void demarrer(racine);

const ORDRE: Categorie[] = ['accessibilite', 'seo', 'geo', 'performance', 'liens'];
const ICONES = { bon: '✓', surveiller: '!', corriger: '✗' } as const;

function el<K extends keyof HTMLElementTagNameMap>(tag: K, attrs: Record<string, string> = {}, ...enfants: (Node | string)[]) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  n.append(...enfants);
  return n;
}

const etatDe = (s: number | null) => (s === null ? 'nd' : s >= 90 ? 'bon' : s >= 70 ? 'surveiller' : 'corriger');

/** Petite courbe de tendance (décorative : les valeurs sont dans le tableau « Historique »). */
function courbe(valeurs: number[]) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 100 32');
  svg.setAttribute('preserveAspectRatio', 'none');
  svg.setAttribute('aria-hidden', 'true');
  if (valeurs.length < 2) return svg;
  const min = Math.min(...valeurs, 60);
  const max = 100;
  const pts = valeurs.map((v, i) => `${(i / (valeurs.length - 1)) * 100},${30 - ((v - min) / (max - min || 1)) * 28}`).join(' ');
  const ligne = document.createElementNS(ns, 'polyline');
  ligne.setAttribute('points', pts);
  ligne.setAttribute('fill', 'none');
  ligne.setAttribute('stroke', 'currentColor');
  ligne.setAttribute('stroke-width', '2');
  ligne.setAttribute('vector-effect', 'non-scaling-stroke');
  svg.append(ligne);
  return svg;
}

async function demarrer(racine: HTMLElement) {
  const T = JSON.parse(racine.dataset.sante!) as Textes;
  const meta = racine.querySelector<HTMLElement>('[data-sante-meta]')!;
  const [rapport, historique] = await Promise.all([
    fetch('/sante/donnees/rapport.json', { cache: 'no-cache' }).then((r) => (r.ok ? (r.json() as Promise<Rapport>) : null)).catch(() => null),
    fetch('/sante/donnees/historique.json', { cache: 'no-cache' }).then((r) => (r.ok ? (r.json() as Promise<Point[]>) : [])).catch(() => [] as Point[]),
  ]);
  if (!rapport) { meta.textContent = T.aucun; return; }

  const date = new Date(rapport.date).toLocaleString(T.langue === 'fr' ? 'fr-CA' : 'en-CA', { dateStyle: 'long', timeStyle: 'short', timeZone: 'America/Toronto' });
  meta.textContent = `${T.dernier} : ${date} · ${rapport.pages} ${T.pages}`;

  // Tuiles : score, état (icône + libellé), tendance sur 7 jours.
  const tuiles = racine.querySelector('[data-sante-tuiles]')!;
  const ilYa7Jours = Date.now() - 7 * 864e5;
  for (const c of ORDRE) {
    const s = rapport.scores[c];
    const etat = etatDe(s);
    const serie = historique.map((p) => p.scores[c]).filter((v): v is number => typeof v === 'number').slice(-30);
    const reference = historique.find((p) => new Date(p.date).getTime() >= ilYa7Jours)?.scores[c];
    const delta = s !== null && typeof reference === 'number' ? s - reference : null;
    tuiles.append(el('li', { class: `sante__tuile sante__tuile--${etat}` },
      el('h3', {}, T.categories[c]),
      el('p', { class: 'sante__score' }, s === null ? '–' : String(s), ' ', el('small', {}, s === null ? T.nd : T.sur100)),
      el('p', { class: 'sante__etat' }, etat === 'nd' ? '' : `${ICONES[etat]} ${T.etats[etat]}`),
      el('p', { class: 'sante__tendance' }, delta === null ? '' : delta === 0 ? T.tendanceStable : `${delta > 0 ? '+' : ''}${delta}${T.tendanceSuffixe}`),
      courbe(serie),
    ));
  }

  // Problèmes : erreurs (à corriger) et avertissements (recommandations), filtrables par catégorie.
  const filtre = racine.querySelector<HTMLSelectElement>('[data-sante-filtre]')!;
  const zoneErreurs = racine.querySelector<HTMLElement>('[data-sante-erreurs]')!;
  const zoneRecos = racine.querySelector<HTMLElement>('[data-sante-recos]')!;
  const nbRecos = racine.querySelector<HTMLElement>('[data-sante-nb-reco]')!;
  const lienTiJoe = (p: Probleme) => {
    const demande = T.demandeModele.replace('{cat}', T.categories[p.categorie]).replace('{prob}', p[T.langue]).replace('{page}', p.page === '/' ? T.site : p.page);
    return el('a', { class: 'bouton', href: `/${T.langue}/ti-joe/?demande=${encodeURIComponent(demande)}`, title: T.demanderAide }, T.demander);
  };
  const tableau = (liste: Probleme[]) => {
    if (!liste.length) return el('p', {}, T.aucunProbleme);
    const corps = el('tbody');
    for (const p of liste) {
      const page = p.page === '/' ? T.site : el('a', { href: p.page }, p.page);
      corps.append(el('tr', {}, el('td', {}, page), el('td', {}, T.categories[p.categorie]), el('td', {}, p[T.langue]), el('td', {}, lienTiJoe(p))));
    }
    return el('div', { class: 'sante__defile' }, el('table', { class: 'sante__tableau' },
      el('thead', {}, el('tr', {}, ...[T.colPage, T.colCategorie, T.colProbleme, T.colAction].map((t) => el('th', { scope: 'col' }, t)))), corps));
  };
  const afficher = () => {
    const choix = filtre.value;
    const liste = rapport.problemes.filter((p) => !choix || p.categorie === choix);
    const recos = liste.filter((p) => p.niveau === 'avertissement');
    zoneErreurs.replaceChildren(tableau(liste.filter((p) => p.niveau === 'erreur')));
    zoneRecos.replaceChildren(tableau(recos));
    nbRecos.textContent = `(${recos.length})`;
  };
  filtre.addEventListener('change', afficher);
  afficher();

  // Historique : les 30 derniers scans, du plus récent au plus ancien.
  const zoneHisto = racine.querySelector<HTMLElement>('[data-sante-historique]')!;
  const lignes = historique.slice(-30).reverse().map((p) => el('tr', {},
    el('td', {}, new Date(p.date).toLocaleDateString(T.langue === 'fr' ? 'fr-CA' : 'en-CA', { dateStyle: 'medium', timeZone: 'America/Toronto' })),
    ...ORDRE.map((c) => el('td', {}, p.scores[c] === null ? '–' : String(p.scores[c])))));
  zoneHisto.replaceChildren(el('div', { class: 'sante__defile' }, el('table', { class: 'sante__tableau' },
    el('thead', {}, el('tr', {}, el('th', { scope: 'col' }, T.colDate), ...ORDRE.map((c) => el('th', { scope: 'col' }, T.categories[c])))),
    el('tbody', {}, ...lignes))));
}
