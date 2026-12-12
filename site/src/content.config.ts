/**
 * Modèle de contenu du site.
 * Chaque page est un fichier Markdown dont l'en-tête (frontmatter) décrit le gabarit,
 * la langue, la région et les modules affichés. Claude (Ti-Joe) et les rédacteurs
 * écrivent dans ce format; le build échoue si une page ne respecte pas le schéma.
 */
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import classement from './data/ressources.json';
import catalogueSolutions from './data/solutions.json';

/** Sujets et types de ressources (src/data/ressources.json, ADR 0023). */
const idsSujets = classement.sujets.map((s) => s.id) as [string, ...string[]];
const idsTypes = classement.types.map((t) => t.id) as [string, ...string[]];
/** Sous-sujets (hubs), étapes du parcours et solutions proposées (ADR 0026). */
const idsSousSujets = classement.sousSujets.map((s) => s.id) as [string, ...string[]];
const idsEtapes = classement.etapes.map((e) => e.id) as [string, ...string[]];
const idsSolutions = catalogueSolutions.solutions.map((s) => s.id) as [string, ...string[]];
const cle = z.string().regex(/^[a-z0-9-]{3,80}$/);

const lien = z.object({ libelle: z.string(), url: z.string() });

const carte = z.object({
  titre: z.string(),
  texte: z.string().optional(),
  lien: lien.optional(),
  /** Identifiant d'une image de la Médiathèque (src/assets/medias/<id>.yml), ex. « usine-fabrication ». */
  image: z.string().optional(),
  alt: z.string().optional(), // ignoré : le texte alternatif vient de la fiche de la Médiathèque
});

/** Un chiffre d'impact doit toujours citer sa source et sa date (aucun chiffre inventé). */
const statistique = z.object({
  valeur: z.string(),
  libelle: z.string(),
  source: z.url(),
  date: z.coerce.date(),
});

const module = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('heros'), titre: z.string(), accroche: z.string(), intro: z.string().optional(), image: z.string().optional(),
    /** Surtitre en majuscules au-dessus du titre (ex. « Services-conseils »), 32 caractères au plus (ADR 0030). */
    surtitre: z.string().max(32).optional(),
    /** Bouton principal (ex. « Vérifier mon admissibilité ») et courte mention sous le bouton (gabarit « produit », ADR 0025). */
    bouton: lien.optional(),
    /** Second bouton, à contour (ex. « En savoir plus »). Seulement avec un bouton principal. */
    boutonSecondaire: lien.optional(),
    /** Avantage clé avec un crochet (ex. « Aucune vérification de crédit à cette étape »), 45 caractères au plus. */
    crochet: z.string().max(45).optional(),
    /** Infos brèves d'une ressource (ex. « Guide · PDF 1,3 Mo », « 10 questions · 5 minutes »), 3 au plus. */
    infos: z.array(z.object({
      icone: z.enum(['document', 'temps', 'telechargement', 'info']).default('info'),
      texte: z.string().max(40),
    })).max(3).optional(),
    /** Mention sous le bouton (date limite, conditions), 65 caractères recommandés; lien facultatif. */
    mention: z.string().optional(),
    mentionLien: z.string().optional(),
  }),
  z.object({ type: z.literal('liens-rapides'), titre: z.string(), liens: z.array(lien) }),
  z.object({ type: z.literal('cartes'), titre: z.string(), colonnes: z.number().int().min(2).max(4).default(3), cartes: z.array(carte) }),
  z.object({ type: z.literal('mission'), titre: z.string(), texte: z.string(), lien: lien.optional() }),
  z.object({ type: z.literal('impact'), titre: z.string(), statistiques: z.array(statistique).min(1) }),
  z.object({ type: z.literal('certification'), titre: z.string(), texte: z.string(), liens: z.array(lien).default([]) }),
  z.object({ type: z.literal('tuiles'), titre: z.string(), tuiles: z.array(carte) }),
  z.object({ type: z.literal('infolettre'), titre: z.string(), texte: z.string() }),
  /**
   * Formulaire de campagne : relayé à HubSpot avec le nom de la campagne, la langue et le centre
   * (ADR 0007). Le courriel est toujours demandé; les autres champs sont choisis par page.
   */
  z.object({
    type: z.literal('formulaire'),
    titre: z.string(),
    texte: z.string().optional(),
    /** Identifiant de la campagne, le même en FR et en EN (ex. « vaughan-transition-electrique »). */
    campagne: z.string().regex(/^[a-z0-9-]{3,64}$/),
    champs: z.array(z.enum(['prenom', 'nom', 'entreprise', 'telephone', 'message'])).default(['prenom', 'nom', 'entreprise']),
    /** Champs obligatoires en plus du courriel. */
    obligatoires: z.array(z.enum(['prenom', 'nom', 'entreprise', 'telephone', 'message'])).default([]),
    bouton: z.string().optional(),
    /** Fichier offert après l'envoi (guide à télécharger) : le lien s'affiche avec le message de remerciement. */
    telechargement: lien.optional(),
  }),
  z.object({
    type: z.literal('regional'),
    /** Titre et texte de la variante d'un centre; « {centre} » est remplacé par son nom. */
    titre: z.string().optional(),
    texte: z.string().optional(),
    /** Façons d'aider (défi ou occasion), affichées avec la personne-ressource du centre. */
    piliers: z.array(z.object({ titre: z.string(), texte: z.string() })).default([]),
    /** Bloc de la version nationale : invitation à choisir un centre. */
    titreNational: z.string().optional(),
    texteNational: z.string().optional(),
  }),
  /**
   * Bandeau d'alerte LEAF (ADR 0032), affiché tout en haut de la page, au-dessus du menu :
   * 1 ou 2 lignes, au plus un lien dans le texte, une action facultative (4 mots au plus),
   * fermable par défaut. Un seul bandeau par page (pas d'empilement).
   */
  z.object({
    type: z.literal('alerte'),
    texte: z.string().max(200),
    lien: lien.optional(),
    action: lien.refine((l) => l.libelle.trim().split(/\s+/).length <= 4 && !/[.!?]$/.test(l.libelle), { message: "Action : 4 mots au plus, sans ponctuation finale (fiche LEAF « Alertes »)" }).optional(),
    niveau: z.enum(['info', 'succes', 'avertissement', 'critique', 'neutre']).default('info'),
    fermable: z.boolean().default(true),
  }),
  /** Image de la Médiathèque avec légende facultative (le texte alternatif vient de sa fiche). */
  z.object({
    type: z.literal('image'),
    image: z.string(),
    legende: z.string().optional(),
    format: z.enum(['16/9', '21/9', '4/3', '1/1']).default('16/9'),
  }),
  /** Appel à l'action : un titre, une phrase et un ou deux boutons. */
  z.object({ type: z.literal('appel-action'), titre: z.string(), texte: z.string().optional(), bouton: lien, secondaire: lien.optional() }),
  /**
   * Liste de ressources (ADR 0023), triée de la plus récente à la plus ancienne. Avec
   * « filtres », le visiteur filtre par sujet et par type (accueil Ressources).
   */
  z.object({
    type: z.literal('ressources'),
    titre: z.string(),
    texte: z.string().optional(),
    filtres: z.boolean().default(false),
    sujet: z.enum(idsSujets).optional(),
    typeRessource: z.enum(idsTypes).optional(),
    limite: z.number().int().min(1).max(60).optional(),
  }),
  /**
   * Prise de rendez-vous avec un directeur de comptes (ADR 0024) : lien HubSpot Meetings
   * (ouvert dans un nouvel onglet) ou, sans lien, renvoi au formulaire de la même campagne.
   */
  z.object({
    type: z.literal('rendez-vous'),
    titre: z.string(),
    texte: z.string().optional(),
    /** Même identifiant que le formulaire de la page (repli et mesure GA4). */
    campagne: z.string().regex(/^[a-z0-9-]{3,64}$/),
    /** Lien de réunion HubSpot (Meetings), ex. https://meetings-na3.hubspot.com/<nom>. */
    url: z.url().regex(/^https:\/\/meetings(-[a-z0-9]+)?\.hubspot\.com\//).optional(),
    duree: z.number().int().min(15).max(120).default(30),
    points: z.array(z.string()).max(4).default([]),
  }),
  /** Avis du visiteur (« Cette ressource vous a-t-elle aidé? ») : GA4 et sondage Formbricks de suivi. */
  z.object({ type: z.literal('avis'), question: z.string().optional() }),
  /** Calculatrice de remboursement de prêt (outil interactif, calcul dans le navigateur). */
  z.object({ type: z.literal('calculatrice-pret'), titre: z.string(), texte: z.string().optional() }),
  /* ---- Page produit (gabarit « produit », ADR 0025) : modules réutilisables sur toute page. ---- */
  /** Options comparées côte à côte (ex. deux formules de prêt) : points forts, critères et bouton. */
  z.object({
    type: z.literal('options'),
    titre: z.string(),
    texte: z.string().optional(),
    options: z.array(z.object({
      titre: z.string(),
      /** Courte étiquette sous le titre (ex. « Approbation plus rapide »). */
      etiquette: z.string().optional(),
      points: z.array(z.string()).min(1),
      titreCriteres: z.string().optional(),
      criteres: z.array(z.string()).default([]),
      bouton: lien.optional(),
    })).min(2).max(3),
    /** Phrase sous les options (ex. « Respecter les critères ne garantit pas l'approbation. »). */
    note: z.string().optional(),
    lien: lien.optional(),
  }),
  /** Étapes numérotées (« Comment ça fonctionne », « Comment faire une demande »). */
  z.object({
    type: z.literal('etapes'),
    titre: z.string(),
    texte: z.string().optional(),
    numerotees: z.boolean().default(true),
    etapes: z.array(z.object({ titre: z.string(), texte: z.string() })).min(2).max(6),
    lien: lien.optional(),
  }),
  /** Liste à puces en grille (ex. « À quoi peut servir le prêt »). */
  z.object({ type: z.literal('liste'), titre: z.string(), texte: z.string().optional(), elements: z.array(z.string()).min(2).max(12) }),
  /** Critères d'admissibilité : un libellé et l'exigence, en tableau. */
  z.object({
    type: z.literal('admissibilite'),
    titre: z.string(),
    texte: z.string().optional(),
    criteres: z.array(z.object({ libelle: z.string(), exigence: z.string() })).min(1).max(10),
    lien: lien.optional(),
  }),
  /**
   * Témoignage d'un client. Un témoignage réel exige l'accord écrit de la personne; un exemple
   * de démonstration porte « fictif: true » et le site l'affiche comme tel.
   */
  z.object({
    type: z.literal('temoignage'),
    /** 50 mots au plus, des bénéfices précis (fiche LEAF « Témoignage », ADR 0032). */
    citation: z.string().min(20).refine((c) => c.trim().split(/\s+/).length <= 50, { message: 'Témoignage : 50 mots au plus (fiche LEAF).' }),
    nom: z.string(),
    role: z.string(),
    entreprise: z.string().optional(),
    image: z.string().optional(),
    fictif: z.boolean().default(false),
  }),
  /** Questions fréquentes en accordéon (balises details/summary, sans JavaScript). */
  z.object({
    type: z.literal('faq'),
    titre: z.string(),
    /** Accordéon LEAF (ADR 0031) : 2 lignes au moins; titres courts (30 caractères recommandés). */
    questions: z.array(z.object({ question: z.string(), reponse: z.string() })).min(2).max(15),
    lien: lien.optional(),
    /** Niveau des titres des questions : H3 par défaut, H4 si la section est elle-même sous un H3. */
    niveauTitre: z.union([z.literal(3), z.literal(4)]).default(3),
    /** Ouvrir une question ferme les autres. Par défaut, chaque question reste ouverte jusqu'à ce qu'on la ferme. */
    fermerLesAutres: z.boolean().default(false),
  }),
  /** Bandeau « Parlez-nous » : courriel (lien), téléphone et clavardage (ouvre l'assistant du site). */
  z.object({
    type: z.literal('contact'),
    titre: z.string(),
    texte: z.string().optional(),
    courriel: lien.optional(),
    telephone: z.string().regex(/^1-\d{3}-\d{3}-\d{4}$/).optional(),
    precisionTelephone: z.string().optional(),
    clavardage: z.boolean().default(false),
  }),
  /** Notes de bas de page (conditions), numérotées dans l'ordre des renvois ¹ ² ³ du texte. */
  z.object({ type: z.literal('notes'), titre: z.string().optional(), notes: z.array(z.string()).min(1).max(10) }),
  z.object({ type: z.literal('contenu') }), // insère le corps Markdown de la page
]);

const pages = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/pages' }),
  schema: z.object({
    titre: z.string(),
    /** Titre plus court pour l'onglet et les moteurs, si le titre dépasse 54 caractères (ADR 0027). */
    titreSeo: z.string().max(54).optional(),
    description: z.string().max(160),
    langue: z.enum(['fr', 'en']),
    /** Clé commune aux versions FR et EN d'une même page. */
    cleTraduction: z.string(),
    /** Chemin public sans la langue, ex. « a-propos/qui-nous-sommes ». */
    chemin: z.string(),
    gabarit: z.enum(['accueil-section', 'article', 'centre', 'ressource', 'produit']).default('article'),
    fil: z.array(lien).default([]),
    region: z.string().default('national'),
    statut: z.enum(['brouillon', 'approuve', 'publie']).default('publie'),
    publication: z.coerce.date().optional(),
    expiration: z.coerce.date().optional(),
    sourceOriginale: z.url().optional(),
    /**
     * « En bref » (ADR 0027) : la réponse courte de la page, en 1 ou 2 phrases, affichée sous le
     * héros. Les moteurs de réponse IA citent plus volontiers ce genre de passage autonome.
     */
    enBref: z.string().min(40).max(320).optional(),
    modules: z.array(module).default([{ type: 'contenu' }]),
    /**
     * Fiche d'une ressource (gabarit « ressource », ADR 0023) : classement, temps de lecture
     * et fichier à télécharger. Le temps de lecture est calculé du texte s'il n'est pas donné.
     */
    ressource: z
      .object({
        type: z.enum(idsTypes),
        sujet: z.enum(idsSujets),
        resume: z.string().min(20).max(220),
        miseAJour: z.coerce.date(),
        duree: z.number().int().min(1).max(240).optional(),
        image: z.string().optional(),
        fichier: z.object({ url: z.string().regex(/^\/fichiers\/ressources\/[a-z0-9-]+\.pdf$/), pages: z.number().int().min(1) }).optional(),
        /** Page de bdc.ca qui a inspiré la ressource (réécrite, jamais copiée). Non affichée. */
        inspiration: z.url().optional(),
        /**
         * Parcours de lecture (ADR 0026) : sous-sujet (hub, 2e niveau sous le sujet) et étape
         * du lecteur : « a » découverte, « b » considération, « c » décision. L'étape choisit le
         * gabarit (A et B : boîte de droite d'articles + 3 boîtes en bas; C : solutions seulement).
         */
        sousSujet: z.enum(idsSousSujets),
        etape: z.enum(idsEtapes),
        /** Exception à la règle de la boîte de droite : étapes proposées à la place de la règle (ex. un B qui propose des A). */
        etapesSuggerees: z.array(z.enum(idsEtapes)).min(1).optional(),
        /** Zone 2, « Explorer davantage » : articles d'autres sujets (cleTraduction), sans règle d'étape. */
        transversaux: z.array(cle).max(3).optional(),
        /** Zone 3, boîte à outils : outils et modèles pertinents (cleTraduction). */
        outils: z.array(cle).max(3).optional(),
        /** Zone 4 (et boîte de droite des articles C) : solutions de financement et services-conseils (src/data/solutions.json). */
        solutions: z.array(z.enum(idsSolutions)).min(1).max(4).optional(),
      })
      .refine((r) => classement.sousSujets.find((x) => x.id === r.sousSujet)?.sujet === r.sujet, {
        message: 'Le sous-sujet doit appartenir au sujet de la ressource (src/data/ressources.json).',
      })
      .optional(),
    /**
     * Test A/B (ADR 0004) : modules de la variante B. Chaque module remplace le premier
     * module du même type de la version A; le reste de la page est identique.
     */
    varianteB: z
      .object({ experience: z.string().regex(/^[a-z0-9-]{3,40}$/), modules: z.array(module).min(1) })
      .optional(),
  }).refine((p) => (p.gabarit === 'ressource') === Boolean(p.ressource), {
    message: 'Le gabarit « ressource » exige le champ « ressource » (et seulement lui).',
  }).refine((p) => p.modules.every((m) => m.type !== 'heros' || !(m.crochet && m.infos?.length)), {
    message: 'Héros : le crochet et les infos ne vont pas ensemble; choisissez l’un ou l’autre (ADR 0030).',
  }).refine((p) => p.modules.every((m) => m.type !== 'heros' || !m.boutonSecondaire || Boolean(m.bouton)), {
    message: 'Héros : un bouton secondaire demande un bouton principal (ADR 0030).',
  }).refine((p) => p.modules.filter((m) => m.type === 'alerte').length <= 1, {
    message: 'Un seul bandeau d’alerte par page : la fiche LEAF déconseille de les empiler (ADR 0032).',
  }).refine((p) => p.gabarit !== 'produit' || (p.modules[0]?.type === 'heros' && 'bouton' in p.modules[0] && Boolean(p.modules[0].bouton)), {
    message: 'Le gabarit « produit » commence par un module « heros » avec un bouton (ex. « Vérifier mon admissibilité »).',
  }),
});

const centres = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/data/centres' }),
  schema: z.object({
    nom: z.object({ fr: z.string(), en: z.string() }),
    province: z.string().length(2),
    adresse: z.object({ fr: z.string(), en: z.string() }),
    telephone: z.string(),
    bcm: z.object({
      nom: z.string(),
      titre: z.object({ fr: z.string(), en: z.string() }),
      // Avatar illustré (style BD) en attendant des photos autorisées. Choisi par un humain, jamais deviné du nom.
      avatar: z.enum(['homme', 'femme', 'neutre']).default('neutre'),
    }),
    /** Géolocalisation CloudFront vers ce centre (lu par Terraform pour le KeyValueStore). */
    geo: z.object({
      provinces: z.array(z.string().regex(/^[A-Z]{2}-[A-Z]{2}$/)).default([]),
      villes: z.array(z.string().regex(/^[A-Z]{2}-[A-Z]{2}:[a-z0-9-]+$/)).default([]),
    }),
    /** Page publique d'où viennent l'adresse et le téléphone. */
    source: z.url(),
    dateSource: z.coerce.date(),
  }),
});

/**
 * Médiathèque (DAM léger, ADR 0020) : une fiche YAML par image dans src/assets/medias/.
 * Le build convertit l'image en AVIF/WebP; le point focal (en %) guide tous les recadrages.
 */
const medias = defineCollection({
  loader: glob({ pattern: '*.yml', base: './src/assets/medias' }),
  schema: ({ image }) =>
    z.object({
      fichier: image(),
      titre: z.string(),
      alt_fr: z.string().min(10),
      alt_en: z.string().min(10),
      region: z.string().default('national'),
      secteur: z.string().optional(),
      mots_cles: z.array(z.string()).default([]),
      /** Une image sans source ni licence connue n'entre pas dans la médiathèque. */
      droits: z.object({ source: z.string().min(3), licence: z.string().min(3) }),
      expiration: z.coerce.date(),
      point_focal: z.object({ x: z.number().min(0).max(100), y: z.number().min(0).max(100) }).default({ x: 50, y: 50 }),
    }),
});

/**
 * Tests A/B (ADR 0004) : une fiche JSON par test dans src/data/experiences/. Terraform lit
 * les mêmes fichiers pour activer l'affectation au CDN (KeyValueStore « experiences »).
 */
const experiences = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/data/experiences' }),
  schema: z.object({
    titre: z.string(),
    hypothese: z.string().min(20),
    metrique: z.string(),
    /** URL publiques testées (FR et EN), avec la barre oblique finale. */
    pages: z.array(z.string().regex(/^\/(fr|en)\/[a-z0-9/-]+\/$/)).min(1),
    /** Part des nouveaux visiteurs qui voient la variante B, en %. */
    partB: z.number().int().min(1).max(99).default(50),
    actif: z.boolean().default(false),
    debut: z.coerce.date().optional(),
    fin: z.coerce.date().optional(),
  }),
});

export const collections = { pages, centres, medias, experiences };
