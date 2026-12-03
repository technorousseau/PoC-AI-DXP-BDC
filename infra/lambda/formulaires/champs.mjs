// Validation des champs et correspondance avec HubSpot, sans dépendance AWS (testé par node --test).
export const TYPES = new Set(['infolettre', 'demande', 'campagne']);
export const COURRIEL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const CAMPAGNE = /^[a-z0-9-]{3,64}$/;
const CENTRE = /^[a-z0-9-]{2,64}$/;

// Champs facultatifs du formulaire de campagne : nom interne HubSpot et longueur maximale.
const CHAMPS_CAMPAGNE = {
  prenom: ['firstname', 100],
  nom: ['lastname', 100],
  entreprise: ['company', 100],
  telephone: ['phone', 40],
  message: ['message', 2000],
};

// Propriétés de contact personnalisées créées dans HubSpot (voir docs/runbooks/configurer-hubspot.md).
export const PROPRIETES_HUBSPOT = { campagne: 'campagne_poc', langue: 'langue_poc', centre: 'centre_poc' };

const texte = (v, max) => String(v ?? '').replace(/[\u0000-\u001f\u007f]/g, (c) => (c === '\n' ? '\n' : ' ')).trim().slice(0, max);

/**
 * Valide une soumission. Retourne { erreur } ou { valeurs } nettoyées.
 * Les champs inconnus sont ignorés (on ne garde que ce que le formulaire demande).
 */
export function valider(type, donnees) {
  if (!TYPES.has(type)) return { erreur: 'formulaire inconnu', code: 404 };
  const courriel = String(donnees.courriel ?? '').trim().toLowerCase();
  if (!COURRIEL.test(courriel) || courriel.length > 254) return { erreur: 'courriel invalide', code: 400 };
  const langue = donnees.langue === 'en' ? 'en' : 'fr';
  const centreBrut = String(donnees.centre ?? 'national').trim().toLowerCase();
  const valeurs = {
    courriel, langue,
    centre: CENTRE.test(centreBrut) ? centreBrut : 'national',
    page: texte(donnees.page, 512),
  };
  if (type === 'campagne') {
    const campagne = String(donnees.campagne ?? '').trim();
    if (!CAMPAGNE.test(campagne)) return { erreur: 'campagne invalide', code: 400 };
    valeurs.campagne = campagne;
    for (const [champ, [, max]] of Object.entries(CHAMPS_CAMPAGNE)) {
      const v = texte(donnees[champ], max);
      if (v) valeurs[champ] = v;
    }
  }
  return { valeurs };
}

/** Champs envoyés à l'API de soumission HubSpot (ils doivent exister dans le formulaire HubSpot). */
export function champsHubspot(type, valeurs) {
  const champs = [{ objectTypeId: '0-1', name: 'email', value: valeurs.courriel }];
  if (type !== 'campagne') return champs;
  for (const [champ, [nom]] of Object.entries(CHAMPS_CAMPAGNE)) {
    if (valeurs[champ]) champs.push({ objectTypeId: '0-1', name: nom, value: valeurs[champ] });
  }
  champs.push(
    { objectTypeId: '0-1', name: PROPRIETES_HUBSPOT.campagne, value: valeurs.campagne },
    { objectTypeId: '0-1', name: PROPRIETES_HUBSPOT.langue, value: valeurs.langue },
    { objectTypeId: '0-1', name: PROPRIETES_HUBSPOT.centre, value: valeurs.centre },
  );
  return champs;
}
