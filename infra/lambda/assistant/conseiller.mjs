/**
 * Heures d'ouverture du clavardage avec un conseiller (GET /api/conseiller, ADR 0034).
 *
 * La région vient de l'adresse IP du visiteur : CloudFront ajoute les en-têtes
 * CloudFront-Viewer-Country, CloudFront-Viewer-Country-Region et CloudFront-Viewer-Time-Zone
 * (politique « AllViewerExceptHostHeader » du comportement /api/*). Aucune adresse IP n'est
 * lue ni conservée ici.
 *
 * Règle : du lundi au vendredi, de 8 h à 16 h, à l'heure locale de la province du visiteur.
 * Hors Canada ou région inconnue : heure de l'Est (siège social de BDC).
 * Les jours fériés ne sont pas pris en compte dans le prototype.
 */

export const OUVERTURE = 8; // 8 h
export const FERMETURE = 16; // 16 h (exclu : 16 h 00 = fermé)

/** Fuseau horaire principal de chaque province ou territoire (codes ISO 3166-2:CA). */
export const PROVINCES = {
  BC: { fuseau: 'America/Vancouver', fr: 'de la Colombie-Britannique', en: 'British Columbia' },
  AB: { fuseau: 'America/Edmonton', fr: 'de l\'Alberta', en: 'Alberta' },
  SK: { fuseau: 'America/Regina', fr: 'de la Saskatchewan', en: 'Saskatchewan' },
  MB: { fuseau: 'America/Winnipeg', fr: 'du Manitoba', en: 'Manitoba' },
  ON: { fuseau: 'America/Toronto', fr: 'de l\'Ontario', en: 'Ontario' },
  QC: { fuseau: 'America/Toronto', fr: 'du Québec', en: 'Quebec' },
  NB: { fuseau: 'America/Moncton', fr: 'du Nouveau-Brunswick', en: 'New Brunswick' },
  NS: { fuseau: 'America/Halifax', fr: 'de la Nouvelle-Écosse', en: 'Nova Scotia' },
  PE: { fuseau: 'America/Halifax', fr: 'de l\'Île-du-Prince-Édouard', en: 'Prince Edward Island' },
  NL: { fuseau: 'America/St_Johns', fr: 'de Terre-Neuve-et-Labrador', en: 'Newfoundland and Labrador' },
  YT: { fuseau: 'America/Whitehorse', fr: 'du Yukon', en: 'Yukon' },
  NT: { fuseau: 'America/Yellowknife', fr: 'des Territoires du Nord-Ouest', en: 'Northwest Territories' },
  NU: { fuseau: 'America/Iqaluit', fr: 'du Nunavut', en: 'Nunavut' },
};
const DEFAUT = { fuseau: 'America/Toronto', fr: 'de l\'Est', en: 'Eastern' };

const JOURS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/** Jour de la semaine (0 = dimanche), heure et minutes dans un fuseau donné. */
export function heureLocale(maintenant, fuseau) {
  const parties = Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', { timeZone: fuseau, weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
      .formatToParts(maintenant)
      .map((p) => [p.type, p.value]),
  );
  return { jour: JOURS.indexOf(parties.weekday), heure: Number(parties.hour), minute: Number(parties.minute) };
}

/** Prochaine ouverture : 0 = aujourd'hui (avant 8 h), sinon nombre de jours à attendre. */
function joursAvantOuverture({ jour, heure }) {
  const ouvrable = jour >= 1 && jour <= 5;
  if (ouvrable && heure < OUVERTURE) return { dans: 0, jour };
  let j = jour;
  for (let n = 1; n <= 7; n++) {
    j = (j + 1) % 7;
    if (j >= 1 && j <= 5) return { dans: n, jour: j };
  }
  return { dans: 1, jour: 1 };
}

const NOMS_JOURS = {
  fr: ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'],
  en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
};

/**
 * Calcule l'état du clavardage humain.
 * @param {Record<string,string>} entetes en-têtes de la requête (noms en minuscules)
 * @param {Date} maintenant
 * @param {Record<string,string>} params paramètres d'URL : region=CA-AB (démonstration),
 *   forcer=ouvert|ferme (démonstration et tests, sans effet sur la règle réelle)
 */
export function horaire(entetes = {}, maintenant = new Date(), params = {}) {
  let pays = entetes['cloudfront-viewer-country'] ?? '';
  let code = entetes['cloudfront-viewer-country-region'] ?? '';
  const force = /^CA-([A-Z]{2})$/.exec(String(params.region ?? '').toUpperCase());
  if (force && PROVINCES[force[1]]) { pays = 'CA'; code = force[1]; }
  const province = pays === 'CA' && PROVINCES[code] ? code : null;
  const zone = province ? PROVINCES[province] : DEFAUT;
  const local = heureLocale(maintenant, zone.fuseau);
  let ouvert = local.jour >= 1 && local.jour <= 5 && local.heure >= OUVERTURE && local.heure < FERMETURE;
  if (params.forcer === 'ouvert') ouvert = true;
  if (params.forcer === 'ferme') ouvert = false;
  const prochaine = ouvert ? null : joursAvantOuverture(local);
  const prochaineTexte = prochaine && {
    fr: prochaine.dans === 0 ? 'aujourd\'hui à 8 h' : prochaine.dans === 1 ? 'demain à 8 h' : `${NOMS_JOURS.fr[prochaine.jour]} à 8 h`,
    en: prochaine.dans === 0 ? 'today at 8 a.m.' : prochaine.dans === 1 ? 'tomorrow at 8 a.m.' : `${NOMS_JOURS.en[prochaine.jour]} at 8 a.m.`,
  };
  return {
    ouvert,
    province: province ? `CA-${province}` : null,
    fuseau: zone.fuseau,
    heureLocale: `${String(local.heure).padStart(2, '0')}:${String(local.minute).padStart(2, '0')}`,
    heures: { fr: `du lundi au vendredi, de 8 h à 16 h (heure ${zone.fr})`, en: `Monday to Friday, 8 a.m. to 4 p.m. (${zone.en} time)` },
    prochaine: prochaineTexte,
  };
}
