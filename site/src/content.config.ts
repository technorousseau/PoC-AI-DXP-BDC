/**
 * Modèle de contenu du site.
 * Chaque page est un fichier Markdown dont l'en-tête (frontmatter) décrit le gabarit,
 * la langue, la région et les modules affichés. Claude (Ti-Joe) et les rédacteurs
 * écrivent dans ce format; le build échoue si une page ne respecte pas le schéma.
 */
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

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
  z.object({ type: z.literal('heros'), titre: z.string(), accroche: z.string(), intro: z.string().optional(), image: z.string().optional() }),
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
  /** Bandeau d'alerte (ex. annonce gouvernementale) : une phrase et un lien vers la page détaillée. */
  z.object({ type: z.literal('alerte'), texte: z.string(), lien: lien }),
  /** Image de la Médiathèque avec légende facultative (le texte alternatif vient de sa fiche). */
  z.object({
    type: z.literal('image'),
    image: z.string(),
    legende: z.string().optional(),
    format: z.enum(['16/9', '21/9', '4/3', '1/1']).default('16/9'),
  }),
  z.object({ type: z.literal('contenu') }), // insère le corps Markdown de la page
]);

const pages = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/pages' }),
  schema: z.object({
    titre: z.string(),
    description: z.string().max(160),
    langue: z.enum(['fr', 'en']),
    /** Clé commune aux versions FR et EN d'une même page. */
    cleTraduction: z.string(),
    /** Chemin public sans la langue, ex. « a-propos/qui-nous-sommes ». */
    chemin: z.string(),
    gabarit: z.enum(['accueil-section', 'article', 'centre']).default('article'),
    fil: z.array(lien).default([]),
    region: z.string().default('national'),
    statut: z.enum(['brouillon', 'approuve', 'publie']).default('publie'),
    publication: z.coerce.date().optional(),
    expiration: z.coerce.date().optional(),
    sourceOriginale: z.url().optional(),
    modules: z.array(module).default([{ type: 'contenu' }]),
    /**
     * Test A/B (ADR 0004) : modules de la variante B. Chaque module remplace le premier
     * module du même type de la version A; le reste de la page est identique.
     */
    varianteB: z
      .object({ experience: z.string().regex(/^[a-z0-9-]{3,40}$/), modules: z.array(module).min(1) })
      .optional(),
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
