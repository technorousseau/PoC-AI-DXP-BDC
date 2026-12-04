/**
 * Recopie la Médiathèque du dépôt (src/assets/medias/*.yml) dans la base Notion
 * « Médiathèque », pour que les rédacteurs choisissent une image sans quitter Notion
 * (ADR 0020). Une ligne par image, repérée par son Identifiant (nom de la fiche sans .yml),
 * avec l'aperçu en couverture (affiché par la vue Galerie).
 *
 * Sens unique : dépôt → Notion. On ne modifie pas une image dans Notion; on l'ajoute ou on
 * la change dans le dépôt (Médiathèque du site, ou fichier + fiche YAML).
 *  - fiche sans ligne Notion : ligne créée (État « Disponible »);
 *  - ligne existante : propriétés et aperçu mis à jour;
 *  - ligne dont la fiche n'existe plus : État « Retirée du site » (jamais supprimée, car des
 *    pages de Contenus peuvent la citer).
 *
 * Lancé par le workflow « Médiathèque vers Notion » à chaque changement de la médiathèque
 * sur main. Variables : NOTION_TOKEN (secret), NOTION_SOURCE_MEDIAS (source de données).
 */
import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'yaml';

const DOSSIER = join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'assets', 'medias');
const API = 'https://api.notion.com/v1';
const VERSION_NOTION = '2025-09-03';
const DEPOT_BRUT = 'https://raw.githubusercontent.com/technorousseau/PoC-AI-DXP-BDC/main/site/src/assets/medias';

/** Le site est protégé par mot de passe : l'aperçu vient du dépôt public. */
export const urlApercu = (fichier) => `${DEPOT_BRUT}/${encodeURIComponent(basename(fichier))}`;

/** Fiches de la médiathèque : [{ id, ...fiche }]. */
export function lireFiches(dossier = DOSSIER) {
  return readdirSync(dossier)
    .filter((f) => f.endsWith('.yml'))
    .sort()
    .map((f) => ({ id: f.replace(/\.yml$/, ''), ...parse(readFileSync(join(dossier, f), 'utf8')) }));
}

const texte = (t) => ({ rich_text: t ? [{ text: { content: String(t).slice(0, 1900) } }] : [] });
const dateIso = (d) => (d instanceof Date ? d.toISOString().slice(0, 10) : String(d).slice(0, 10));
// Notion refuse les virgules dans les options de sélection.
const option = (v) => String(v).replace(/,/g, ' ').trim();

/** Propriétés de la ligne Notion pour une fiche. */
export function proprietes(f) {
  const p = {
    Identifiant: { title: [{ text: { content: f.id } }] },
    Titre: texte(f.titre),
    'Alt FR': texte(f.alt_fr),
    'Alt EN': texte(f.alt_en),
    Région: { select: { name: option(f.region ?? 'national') } },
    Secteur: f.secteur ? { select: { name: option(f.secteur) } } : { select: null },
    'Mots-clés': { multi_select: (f.mots_cles ?? []).map((m) => ({ name: option(m) })) },
    Source: texte(f.droits?.source),
    Licence: texte(f.droits?.licence),
    Expiration: f.expiration ? { date: { start: dateIso(f.expiration) } } : { date: null },
    'Point focal': texte(f.point_focal ? `${f.point_focal.x} % / ${f.point_focal.y} %` : '50 % / 50 %'),
    Aperçu: { url: urlApercu(f.fichier) },
    État: { select: { name: 'Disponible' } },
  };
  return p;
}

const paragraphe = (t) => ({ object: 'block', type: 'paragraph', paragraph: { rich_text: [{ text: { content: t } }] } });

/** Contenu d'une nouvelle ligne : l'image et le mode d'emploi. */
export function blocs(f) {
  return [
    { object: 'block', type: 'image', image: { type: 'external', external: { url: urlApercu(f.fichier) }, caption: [{ text: { content: f.alt_fr } }] } },
    paragraphe(`Pour l'utiliser dans une page de Contenus : tapez @${f.id} dans la section (héros, carte ou image avec légende), ou ajoutez-la à la propriété « Images » de la page.`),
    paragraphe('Fiche gérée dans le dépôt GitHub (site/src/assets/medias). Une modification faite ici serait remplacée à la prochaine recopie.'),
  ];
}

async function notion(chemin, corps, methode = 'POST') {
  if (process.env.SIMULATION === '1') {
    console.error(`[simulation] ${methode} ${chemin} ${JSON.stringify(corps).slice(0, 200)}`);
    return chemin.endsWith('/query') ? { results: [] } : { id: 'simulation' };
  }
  const r = await fetch(`${API}${chemin}`, {
    method: methode,
    headers: { Authorization: `Bearer ${process.env.NOTION_TOKEN}`, 'Notion-Version': VERSION_NOTION, 'Content-Type': 'application/json' },
    body: JSON.stringify(corps),
  });
  const json = await r.json();
  if (!r.ok) throw new Error(`Notion ${methode} ${chemin} : ${r.status} ${json.message ?? ''}`);
  return json;
}

const titreDe = (ligne) => (ligne.properties?.Identifiant?.title ?? []).map((t) => t.plain_text ?? t.text?.content ?? '').join('');

/** Synchronise toutes les fiches. Renvoie une ligne de résultat par image. */
export async function synchroniser({ source, fiches = lireFiches() }) {
  const lignes = [];
  let curseur;
  do {
    const r = await notion(`/data_sources/${source}/query`, curseur ? { start_cursor: curseur, page_size: 100 } : { page_size: 100 });
    lignes.push(...r.results);
    curseur = r.has_more ? r.next_cursor : undefined;
  } while (curseur);

  const parId = new Map(lignes.map((l) => [titreDe(l), l]));
  const resultats = [];
  for (const f of fiches) {
    const ligne = parId.get(f.id);
    const couverture = { type: 'external', external: { url: urlApercu(f.fichier) } };
    if (ligne) {
      await notion(`/pages/${ligne.id}`, { properties: proprietes(f), cover: couverture }, 'PATCH');
      resultats.push(`mise à jour : ${f.id}`);
    } else {
      await notion('/pages', { parent: { type: 'data_source_id', data_source_id: source }, icon: { type: 'emoji', emoji: '🖼️' }, cover: couverture, properties: proprietes(f), children: blocs(f) });
      resultats.push(`créée : ${f.id}`);
    }
  }
  const presentes = new Set(fiches.map((f) => f.id));
  for (const [id, ligne] of parId) {
    if (presentes.has(id) || ligne.properties?.État?.select?.name === 'Retirée du site') continue;
    await notion(`/pages/${ligne.id}`, { properties: { État: { select: { name: 'Retirée du site' } } } }, 'PATCH');
    resultats.push(`retirée du site : ${id}`);
  }
  return resultats;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (!process.env.NOTION_TOKEN && process.env.SIMULATION !== '1') {
    console.log('NOTION_TOKEN absent : rien à faire.');
    process.exit(0);
  }
  const resultats = await synchroniser({ source: process.env.NOTION_SOURCE_MEDIAS });
  console.log(resultats.join('\n'));
}
