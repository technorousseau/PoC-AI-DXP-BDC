/** Libellés d'interface FR/EN (hors contenu éditorial, qui vit dans src/content). */
export const langues = ['fr', 'en'] as const;
export type Langue = (typeof langues)[number];

export const ui = {
  fr: {
    nomSite: 'BDC',
    slogan: 'La banque des entrepreneur.es',
    autreLangue: 'English',
    sauterContenu: 'Passer au contenu principal',
    recherche: 'Rechercher',
    menu: 'Menu',
    filAriane: "Fil d'Ariane",
    accueil: 'Accueil',
    // Hors portée du PoC : les sections autres que « À propos » renvoient vers bdc.ca.
    nav: [
      { libelle: 'Financement', url: 'https://www.bdc.ca/fr/financement' },
      { libelle: 'Consultation', url: 'https://www.bdc.ca/fr/consultation' },
      { libelle: 'Industries', url: 'https://www.bdc.ca/fr/industries' },
      { libelle: 'À propos', url: '/fr/a-propos/' },
      { libelle: 'Carrières', url: 'https://www.bdc.ca/fr/carrieres' },
      { libelle: 'Nous joindre', url: 'https://www.bdc.ca/fr/nous-joindre' },
    ],
    pied: {
      apprendre: 'En apprendre plus',
      joindre: 'Nous joindre',
      telephone: '1-877-232-2269',
      mentions: 'Prototype interne non officiel. Contenu reproduit de bdc.ca à des fins de démonstration seulement.',
      temoins: 'Paramètres des témoins',
      propulse: 'Site géré par Ti-Joe Connaissant, propulsé par Claude',
    },
    infolettre: { courriel: 'Adresse courriel', bouton: "S'inscrire" },
    regional: {
      titre: 'Votre centre d’affaires',
      bcm: 'Votre directrice ou directeur de comptes',
      appeler: 'Appeler le centre',
      expertises: 'Expertises',
      changer: 'Choisir un autre centre',
    },
    rechercheTitre: 'Rechercher dans le site',
    introuvable: 'Page introuvable',
  },
  en: {
    nomSite: 'BDC',
    slogan: 'The bank for entrepreneurs',
    autreLangue: 'Français',
    sauterContenu: 'Skip to main content',
    recherche: 'Search',
    menu: 'Menu',
    filAriane: 'Breadcrumb',
    accueil: 'Home',
    nav: [
      { libelle: 'Financing', url: 'https://www.bdc.ca/en/financing' },
      { libelle: 'Consulting', url: 'https://www.bdc.ca/en/consulting' },
      { libelle: 'Industries', url: 'https://www.bdc.ca/en/industries' },
      { libelle: 'About', url: '/en/about/' },
      { libelle: 'Careers', url: 'https://www.bdc.ca/en/careers' },
      { libelle: 'Contact us', url: 'https://www.bdc.ca/en/contact-us' },
    ],
    pied: {
      apprendre: 'Learn more',
      joindre: 'Contact us',
      telephone: '1-877-232-2269',
      mentions: 'Unofficial internal prototype. Content reproduced from bdc.ca for demonstration purposes only.',
      temoins: 'Cookie settings',
      propulse: 'Site managed by Ti-Joe Connaissant, powered by Claude',
    },
    infolettre: { courriel: 'Email address', bouton: 'Subscribe' },
    regional: {
      titre: 'Your business centre',
      bcm: 'Your account manager',
      appeler: 'Call the centre',
      expertises: 'Expertise',
      changer: 'Choose another centre',
    },
    rechercheTitre: 'Search the site',
    introuvable: 'Page not found',
  },
} as const;

export const t = (langue: Langue) => ui[langue];
