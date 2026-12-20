/**
 * Bandeau de consentement Loi 25 (CookieConsent v3, libre) relié au
 * Google Consent Mode v2. Rien n'est mesuré avant un choix explicite :
 * l'état par défaut « denied » est posé dans <head> avant GTM (voir Gtm.astro).
 */
import 'vanilla-cookieconsent/dist/cookieconsent.css';
import * as CookieConsent from 'vanilla-cookieconsent';
import { activerSondages } from './sondages';
import { consentementMesure } from './mesure';

declare global {
  interface Window { gtag: (...args: unknown[]) => void; __interets?: boolean }
}

function majConsentement() {
  const analytique = CookieConsent.acceptedCategory('analytique');
  const interets = CookieConsent.acceptedCategory('interets');
  window.gtag('consent', 'update', {
    analytics_storage: analytique ? 'granted' : 'denied',
    // Le PoC ne fait pas de publicité : ces signaux restent refusés.
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
  });
  window.dataLayer.push({ event: 'consentement_maj', consent_analytique: analytique, consent_interets: interets });
  // Les événements en attente (exposition à un test A/B, formulaire envoyé) partent après.
  consentementMesure(analytique);
  if (analytique) activerSondages(langue);
  if (!interets) {
    // Retire le témoin d'intérêts et l'historique de lecture si le consentement est retiré.
    document.cookie = 'bdc_interets=; Max-Age=0; Path=/; Secure; SameSite=Lax';
    try { localStorage.removeItem('bdc_lus'); } catch { /* stockage indisponible */ }
  }
  // Parcours de lecture des ressources (ADR 0026) : la boîte de droite écoute ce choix.
  window.__interets = interets;
  window.dispatchEvent(new CustomEvent('bdc:consentement', { detail: { interets } }));
}

const langue = document.documentElement.lang.startsWith('en') ? 'en' : 'fr';

CookieConsent.run({
  revision: 1,
  cookie: { name: 'bdc_consentement', expiresAfterDays: 182, sameSite: 'Lax' },
  guiOptions: {
    consentModal: { layout: 'box', position: 'bottom left', equalWeightButtons: true },
    preferencesModal: { layout: 'box', equalWeightButtons: true },
  },
  categories: {
    necessaire: { enabled: true, readOnly: true },
    analytique: { autoClear: { cookies: [{ name: /^_ga/ }, { name: /^_clck/ }, { name: /^_clsk/ }, { name: /^__hs/ }, { name: 'hubspotutk' }] } },
    interets: {},
  },
  onChange: majConsentement,
  onConsent: majConsentement,
  language: {
    default: langue,
    translations: {
      fr: {
        consentModal: {
          title: 'Votre vie privée',
          description:
            'Nous utilisons des témoins pour mesurer l’utilisation du site et, si vous l’acceptez, adapter le contenu à vos intérêts. Rien n’est activé sans votre accord.',
          acceptAllBtn: 'Tout accepter',
          acceptNecessaryBtn: 'Tout refuser',
          showPreferencesBtn: 'Choisir',
        },
        preferencesModal: {
          title: 'Paramètres des témoins',
          acceptAllBtn: 'Tout accepter',
          acceptNecessaryBtn: 'Tout refuser',
          savePreferencesBtn: 'Enregistrer mes choix',
          closeIconLabel: 'Fermer',
          sections: [
            { title: 'Témoins nécessaires', description: 'Indispensables au fonctionnement du site (langue, centre choisi, version d’une page en test A/B, vos choix de consentement).', linkedCategory: 'necessaire' },
            { title: 'Mesure d’audience', description: 'Google Analytics 4, Microsoft Clarity et de courts sondages Formbricks, pour comprendre comment le site est utilisé et l’améliorer.', linkedCategory: 'analytique' },
            { title: 'Intérêts', description: 'Retient les sujets et les ressources que vous consultez, sur votre appareil seulement, pour vous proposer du contenu pertinent et des articles que vous n’avez pas encore lus (témoin bdc_interets, historique bdc_lus).', linkedCategory: 'interets' },
          ],
        },
      },
      en: {
        consentModal: {
          title: 'Your privacy',
          description:
            'We use cookies to measure site usage and, if you agree, to tailor content to your interests. Nothing is enabled without your consent.',
          acceptAllBtn: 'Accept all',
          acceptNecessaryBtn: 'Reject all',
          showPreferencesBtn: 'Choose',
        },
        preferencesModal: {
          title: 'Cookie settings',
          acceptAllBtn: 'Accept all',
          acceptNecessaryBtn: 'Reject all',
          savePreferencesBtn: 'Save my choices',
          closeIconLabel: 'Close',
          sections: [
            { title: 'Necessary cookies', description: 'Required for the site to work (language, chosen centre, version of a page in an A/B test, your consent choices).', linkedCategory: 'necessaire' },
            { title: 'Audience measurement', description: 'Google Analytics 4, Microsoft Clarity and short Formbricks surveys, to understand how the site is used and improve it.', linkedCategory: 'analytique' },
            { title: 'Interests', description: 'Remembers the topics and resources you view, on your device only, to suggest relevant content and articles you have not read yet (bdc_interets cookie, bdc_lus history).', linkedCategory: 'interets' },
          ],
        },
      },
    },
  },
});

document.querySelectorAll<HTMLElement>('[data-ouvrir-temoins]').forEach((b) =>
  b.addEventListener('click', () => CookieConsent.showPreferences()),
);

// Mesure des clics-pour-appeler (suivi des appels par centre, ADR 0010).
document.addEventListener('click', (e) => {
  const lien = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="tel:"]');
  if (lien) window.dataLayer.push({ event: 'clic_appel', centre: lien.dataset.centre ?? 'national' });
});
