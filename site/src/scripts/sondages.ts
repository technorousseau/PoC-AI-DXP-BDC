/**
 * Sondages Formbricks (ADR 0008), chargés seulement après le consentement « Mesure d'audience »
 * (Loi 25) : la trousse garde un identifiant anonyme dans le navigateur.
 * Les identifiants ci-dessous sont publics (visibles dans toute page qui affiche un sondage).
 * Les sondages eux-mêmes se créent dans Formbricks : docs/runbooks/sondages-formbricks.md.
 */
const FORMBRICKS = {
  appUrl: 'https://app.formbricks.com',
  workspaceId: 'cmx6wv6x35w4k0112vrnvmqku',
  // Ancien identifiant (environnement Production), accepté par Formbricks pour compatibilité.
  environmentId: 'u56pzjz2qjfg8klacxtwmh7w',
};

let demarre = false;
let pret: Promise<typeof import('@formbricks/js').default | undefined> | undefined;

export async function activerSondages(langue: 'fr' | 'en') {
  // Pas de sondage dans les aperçus de PR ni pendant le développement.
  if (demarre || import.meta.env.PUBLIC_APERCU === '1' || import.meta.env.DEV) return;
  demarre = true;
  let fin: (f: typeof import('@formbricks/js').default | undefined) => void = () => {};
  pret = new Promise((r) => (fin = r));
  try {
    const { default: formbricks } = await import('@formbricks/js');
    const { appUrl, workspaceId, environmentId } = FORMBRICKS;
    try {
      await formbricks.setup({ appUrl, workspaceId, prefetch: false });
    } catch {
      await formbricks.setup({ appUrl, environmentId, prefetch: false });
    }
    // Code de langue tel que défini dans Formbricks (Configuration > Langues de l'espace).
    await formbricks.setLanguage(langue);
    fin(formbricks);
  } catch (e) {
    console.warn('Sondages Formbricks indisponibles', e);
    fin(undefined);
  }
}

/**
 * Déclenche une action Formbricks (« code action ») : un sondage relié à cette action dans
 * Formbricks s'ouvre. Sans consentement (Formbricks non chargé), rien ne se passe.
 */
export async function declencherSondage(action: string) {
  const formbricks = await pret;
  try {
    await formbricks?.track(action);
  } catch (e) {
    console.warn(`Action Formbricks « ${action} » non déclenchée`, e);
  }
}
