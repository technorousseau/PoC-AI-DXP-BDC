/**
 * Recopie dans Notion (base « Contenus ») les pages publiées sans passer par Notion
 * (Espace Ti-Joe, @ti-joe dans un ticket, PR manuelle). ADR 0021.
 *
 * Lancé par le workflow « Recopie Notion » quand une PR est fusionnée dans main.
 * Pour chaque page FR/EN modifiée par la PR :
 *  - aucune ligne Notion avec le même Chemin et la même Langue : on en crée une, au statut
 *    « Publié », avec les propriétés et le texte des modules (inventaire en lecture);
 *  - une ligne existe : on la passe à « Publié », on remplit « Lien de la PR » s'il est vide
 *    et, si la PR n'est pas celle de la ligne (texte modifié hors Notion), on ajoute un commentaire qui signale
 *    que le texte du site a changé ailleurs. On ne réécrit jamais le texte d'une page Notion :
 *    il appartient aux rédacteurs.
 *
 * Si la PR modifie le menu (site/src/data/menu.json), les lignes « Approuvé » de la base
 * « Menu du site » passent à « Publié » (ADR 0022).
 *
 * Sens unique : GitHub → Notion. Git reste la source publiée (ADR 0003).
 *
 * Variables : NOTION_TOKEN (secret, intégration interne), NOTION_SOURCE (identifiant de la
 * source de données Contenus), PR_NUMERO, PR_BRANCHE, PR_URL, FICHIERS (un chemin par ligne,
 * relatifs au dépôt). SIMULATION=1 affiche les appels sans rien écrire.
 */
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'yaml';

const RACINE = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const API = 'https://api.notion.com/v1';
const VERSION_NOTION = '2025-09-03';
const MAX_TEXTE = 1900; // Notion limite un bloc de texte à 2000 caractères

/** Fichiers de pages (FR/EN) parmi les fichiers modifiés par la PR. */
export function pagesModifiees(fichiers) {
  return fichiers.filter((f) => /^site\/src\/content\/pages\/(fr|en)\/.+\.md$/.test(f));
}

/** En-tête YAML d'un fichier Markdown. */
export function lireEnTete(texte) {
  const m = texte.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!m) throw new Error('En-tête YAML introuvable');
  return parse(m[1]);
}

/** Origine de la PR, d'après sa branche : Espace Ti-Joe / @ti-joe (claude/issue-N-…) ou autre. */
export function origine(branche) {
  const m = /^claude\/issue-(\d+)-/.exec(branche ?? '');
  return m ? { ticket: Number(m[1]) } : {};
}

function nomCentre(region) {
  if (!region || region === 'national') return 'National';
  const f = join(RACINE, 'site/src/data/centres', `${region}.json`);
  return existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')).nom.fr : 'National';
}

/** Libellé français d'un sujet ou d'un type de ressource (src/data/ressources.json). */
function libelleClassement(liste, id) {
  const c = JSON.parse(readFileSync(join(RACINE, 'site/src/data/ressources.json'), 'utf8'));
  // Notion refuse les virgules dans les options : « Marketing ventes et exportation ».
  return (c[liste].find((x) => x.id === id)?.fr ?? id).replace(/,/g, '');
}

const gabaritNotion = (p) => (p.gabarit === 'accueil-section' && /^(campagnes|campaigns)\//.test(p.chemin) ? 'campagne' : p.gabarit === 'centre' ? 'accueil-section' : p.gabarit);

/** Propriétés de la ligne Notion à partir de l'en-tête de la page. */
export function proprietes(p, prUrl, note) {
  const texte = (t) => ({ rich_text: [{ type: 'text', text: { content: String(t).slice(0, MAX_TEXTE) } }] });
  const props = {
    Titre: { title: [{ type: 'text', text: { content: p.titre } }] },
    Statut: { status: { name: 'Publié' } },
    Langue: { select: { name: p.langue.toUpperCase() } },
    'Clé de traduction': texte(p.cleTraduction),
    Chemin: texte(p.chemin),
    Gabarit: { select: { name: gabaritNotion(p) } },
    Centre: { multi_select: [{ name: nomCentre(p.region) }] },
    'Lien de la PR': { url: prUrl },
    'Notes pour Ti-Joe': texte(note),
  };
  const jour = (d) => new Date(d).toISOString().slice(0, 10);
  // Ressource (ADR 0023) : sujet et type, mêmes libellés que les filtres du site.
  if (p.ressource) {
    props['Type de ressource'] = { select: { name: libelleClassement('types', p.ressource.type) } };
    props.Sujet = { select: { name: libelleClassement('sujets', p.ressource.sujet) } };
    // Parcours de lecture (ADR 0026) : sous-sujet (hub) et étape « A Découverte », « B Considération », « C Décision ».
    if (p.ressource.sousSujet) props['Sous-sujet'] = { select: { name: libelleClassement('sousSujets', p.ressource.sousSujet) } };
    if (p.ressource.etape) props['Étape du parcours'] = { select: { name: `${p.ressource.etape.toUpperCase()} ${libelleClassement('etapes', p.ressource.etape)}` } };
  }
  if (p.publication) props['Publier le'] = { date: { start: jour(p.publication) } };
  if (p.expiration) props['Expire le'] = { date: { start: jour(p.expiration) } };
  return props;
}

/* ---------- Modules → blocs Notion ---------- */

const seg = (content, { gras = false, url } = {}) => ({
  type: 'text',
  text: { content: String(content).slice(0, MAX_TEXTE), ...(url && /^https?:\/\//.test(url) ? { link: { url } } : {}) },
  ...(gras ? { annotations: { bold: true } } : {}),
});
const bloc = (type, rich_text) => ({ object: 'block', type, [type]: { rich_text } });
const para = (...r) => bloc('paragraph', r);
const titre2 = (t) => bloc('heading_2', [seg(t)]);
const puce = (...r) => bloc('bulleted_list_item', r);
const lienSeg = (l) => seg(l.libelle, { url: l.url });

/** Adresse publique d'une image de la Médiathèque (dépôt GitHub public; le site est protégé). */
const DEPOT = process.env.GITHUB_REPOSITORY || 'technorousseau/PoC-AI-DXP-BDC';
export function urlApercu(id) {
  const fiche = join(RACINE, 'site/src/assets/medias', `${id}.yml`);
  if (!/^[a-z0-9-]+$/.test(id) || !existsSync(fiche)) return null;
  const fichier = /^fichier:\s*\.?\/?(\S+)/m.exec(readFileSync(fiche, 'utf8'))?.[1];
  return fichier ? `https://raw.githubusercontent.com/${DEPOT}/main/site/src/assets/medias/${fichier}` : null;
}
/** Bloc image Notion (aperçu) pour une image de la Médiathèque, ou rien si elle est introuvable. */
const apercu = (id, legende) => {
  const url = urlApercu(id);
  return url ? [{ object: 'block', type: 'image', image: { type: 'external', external: { url }, caption: [seg(legende ?? `Aperçu de l'image ${id} (Médiathèque)`)] } }] : [];
};

function cartes(liste) {
  return liste.map((c) => {
    const r = [seg(c.titre, { gras: true })];
    if (c.texte) r.push(seg(` : ${c.texte}`));
    if (c.image) r.push(seg(` (image : ${c.image})`));
    return [puce(...r), ...(c.image ? apercu(c.image) : [])];
  }).flat();
}

/** Un ou plusieurs blocs par module, dans le même esprit que le modèle « Nouvelle campagne ». */
export function blocsModule(m) {
  switch (m.type) {
    case 'heros':
      return [
        ...(m.surtitre ? [para(seg('Surtitre : ', { gras: true }), seg(m.surtitre))] : []),
        bloc('heading_1', [seg(m.titre)]),
        para(seg(m.accroche, { gras: true })),
        ...(m.intro ? [para(seg(m.intro))] : []),
        ...(m.infos?.length ? [para(seg('Infos : ', { gras: true }), seg(m.infos.map((i) => i.texte).join(' · ')))] : []),
        ...(m.crochet ? [para(seg('Crochet : ', { gras: true }), seg(m.crochet))] : []),
        ...(m.bouton ? [para(seg('Bouton : ', { gras: true }), seg(m.bouton.libelle))] : []),
        ...(m.boutonSecondaire ? [para(seg('Second bouton : ', { gras: true }), seg(m.boutonSecondaire.libelle))] : []),
        ...(m.mention ? [para(seg('Mention : ', { gras: true }), seg(m.mention, { url: m.mentionLien }))] : []),
        ...(m.image ? [para(seg('Image : '), seg(m.image)), ...apercu(m.image)] : []),
      ];
    case 'liens-rapides':
      return [titre2(m.titre), ...m.liens.map((l) => puce(lienSeg(l)))];
    case 'cartes':
      return [titre2(m.titre), ...cartes(m.cartes)];
    case 'tuiles':
      return [titre2(m.titre), ...cartes(m.tuiles)];
    case 'mission':
    case 'certification':
      return [titre2(m.titre), para(seg(m.texte)), ...[m.lien, ...(m.liens ?? [])].filter(Boolean).map((l) => puce(lienSeg(l)))];
    case 'impact': {
      const sources = [...new Map(m.statistiques.map((s) => [s.source, s])).values()];
      return [
        titre2(m.titre),
        ...m.statistiques.map((s) => puce(seg(s.valeur, { gras: true }), seg(` ${s.libelle}`))),
        ...sources.map((s) => para(seg('Source : '), seg(s.source, { url: s.source }), seg(`, ${new Date(s.date).toISOString().slice(0, 10)}`))),
      ];
    }
    case 'infolettre':
      return [titre2(m.titre), para(seg(m.texte))];
    case 'formulaire':
      return [
        titre2(m.titre),
        ...(m.texte ? [para(seg(m.texte))] : []),
        para(seg('Formulaire : ', { gras: true }), seg(`campagne ${m.campagne}, champs ${(m.champs ?? []).join(', ')}`)),
        ...(m.telechargement ? [para(seg('Fichier offert après l’envoi : ', { gras: true }), lienSeg(m.telechargement))] : []),
      ];
    case 'regional':
      return [
        ...(m.titre ? [titre2(m.titre)] : []),
        ...(m.texte ? [para(seg(m.texte))] : []),
        ...(m.piliers ?? []).map((p) => puce(seg(p.titre, { gras: true }), seg(` : ${p.texte}`))),
        ...(m.titreNational ? [titre2(m.titreNational)] : []),
        ...(m.texteNational ? [para(seg(m.texteNational))] : []),
      ];
    case 'alerte':
      return [
        bloc('callout', [seg(m.texte), ...(m.lien ? [seg(' '), lienSeg(m.lien)] : [])]),
        ...(m.niveau && m.niveau !== 'info' ? [para(seg('Niveau : ', { gras: true }), seg(m.niveau))] : []),
        ...(m.action ? [para(seg('Action : ', { gras: true }), lienSeg(m.action))] : []),
        ...(m.fermable === false ? [para(seg('Fermable : ', { gras: true }), seg('non'))] : []),
      ];
    case 'image':
      return [
        titre2('Image avec légende'),
        para(seg('Image : ', { gras: true }), seg(`${m.image} (Médiathèque) · format ${m.format ?? '16/9'}`)),
        ...(m.legende ? [para(seg('Légende : ', { gras: true }), seg(m.legende))] : []),
        ...apercu(m.image, m.legende),
      ];
    case 'appel-action':
      return [titre2(m.titre), ...(m.texte ? [para(seg(m.texte))] : []), para(lienSeg(m.bouton)), ...(m.secondaire ? [para(lienSeg(m.secondaire))] : [])];
    case 'ressources':
      return [titre2(m.titre), para(seg('Liste de ressources', { gras: true }), seg(m.filtres ? ' avec filtres par sujet et par type' : ''))];
    case 'avis':
      return [para(seg('Avis : ', { gras: true }), seg('« Cette ressource vous a-t-elle aidé? » Oui / Non'))];
    case 'calculatrice-pret':
      return [titre2(m.titre), ...(m.texte ? [para(seg(m.texte))] : []), para(seg('Calculatrice de prêt (outil interactif)', { gras: true }))];
    // Page produit (gabarit « produit », ADR 0025) : mêmes sections que le modèle Notion « Nouvelle page de financement ».
    case 'options':
      return [
        titre2(m.titre),
        ...(m.texte ? [para(seg(m.texte))] : []),
        ...m.options.flatMap((o) => [
          bloc('heading_3', [seg(o.etiquette ? `${o.titre} (${o.etiquette})` : o.titre)]),
          ...o.points.map((x) => puce(seg(x))),
          ...((o.criteres ?? []).length ? [para(seg(`${o.titreCriteres ?? 'Critères'} : `, { gras: true }), seg(o.criteres.join(' · ')))] : []),
          ...(o.bouton ? [para(seg('Bouton : ', { gras: true }), seg(o.bouton.libelle))] : []),
        ]),
        ...(m.note ? [para(seg(m.note))] : []),
      ];
    case 'etapes':
      return [titre2(m.titre), ...(m.texte ? [para(seg(m.texte))] : []), ...m.etapes.map((e) => bloc(m.numerotees === false ? 'bulleted_list_item' : 'numbered_list_item', [seg(e.titre, { gras: true }), seg(` : ${e.texte}`)]))];
    case 'liste':
      return [titre2(m.titre), ...(m.texte ? [para(seg(m.texte))] : []), ...m.elements.map((x) => puce(seg(x)))];
    case 'admissibilite':
      return [titre2(m.titre), ...(m.texte ? [para(seg(m.texte))] : []), ...m.criteres.map((c) => puce(seg(c.libelle, { gras: true }), seg(` : ${c.exigence}`)))];
    case 'temoignage':
      return [titre2(m.fictif ? 'Témoignage (fictif)' : 'Témoignage'), bloc('quote', [seg(m.citation)]), para(seg(m.nom, { gras: true }), seg(`, ${m.role}${m.entreprise ? `, ${m.entreprise}` : ''}`))];
    case 'faq':
      return [titre2(m.titre), ...(m.fermerLesAutres ? [para(seg('Une seule réponse ouverte à la fois : ', { gras: true }), seg('oui'))] : []), ...m.questions.flatMap((q) => [bloc('heading_3', [seg(q.question)]), para(seg(q.reponse))])];
    case 'contact':
      return [
        titre2(m.titre),
        ...(m.texte ? [para(seg(m.texte))] : []),
        ...(m.courriel ? [puce(seg('Courriel : ', { gras: true }), lienSeg(m.courriel))] : []),
        ...(m.telephone ? [puce(seg('Téléphone : ', { gras: true }), seg(m.telephone + (m.precisionTelephone ? ` (${m.precisionTelephone})` : '')))] : []),
        ...(m.clavardage ? [puce(seg('Clavardage : ', { gras: true }), seg('oui (assistant du site)'))] : []),
      ];
    case 'notes':
      return [titre2(m.titre ?? 'Notes'), ...m.notes.map((n) => bloc('numbered_list_item', [seg(n)]))];
    default:
      return [];
  }
}

/** Corps complet de la page Notion recopiée. */
export function blocsPage(p, corpsMarkdown, entete) {
  const blocs = [bloc('quote', [seg(entete)]), para(seg('Description : ', { gras: true }), seg(p.description))];
  for (const m of p.modules ?? [{ type: 'contenu' }]) {
    if (m.type === 'contenu') {
      // Corps Markdown : un paragraphe par bloc de texte, les titres ## deviennent des titres.
      for (const b of corpsMarkdown.split(/\n\s*\n/).map((x) => x.trim()).filter(Boolean)) {
        const t = /^#{1,3}\s+(.*)$/.exec(b);
        blocs.push(t ? titre2(t[1]) : para(seg(b)));
      }
    } else blocs.push(...blocsModule(m));
  }
  if (p.varianteB) blocs.push(para(seg('Test A/B en cours : ', { gras: true }), seg(p.varianteB.experience)));
  return blocs.slice(0, 100); // limite Notion par appel
}

/* ---------- Appels à l'API Notion ---------- */

async function notion(chemin, corps, methode = 'POST') {
  if (process.env.SIMULATION === '1') {
    console.log(`[simulation] ${methode} ${chemin}`, JSON.stringify(corps).slice(0, 300));
    return chemin.endsWith('/query') ? { results: [] } : { id: 'simulation', url: 'https://www.notion.so/simulation' };
  }
  const r = await fetch(`${API}${chemin}`, {
    method: methode,
    headers: {
      authorization: `Bearer ${process.env.NOTION_TOKEN}`,
      'notion-version': VERSION_NOTION,
      'content-type': 'application/json',
    },
    body: JSON.stringify(corps),
  });
  const json = await r.json();
  if (!r.ok) throw new Error(`Notion ${methode} ${chemin} : ${r.status} ${json.code ?? ''} ${json.message ?? ''}`);
  return json;
}

const valeurTexte = (prop) => (prop?.rich_text ?? []).map((t) => t.plain_text).join('');

/** Traite une page; renvoie une ligne de résumé. */
export async function recopier(fichier, { source, prNumero, prUrl, branche }) {
  const brut = readFileSync(join(RACINE, fichier), 'utf8');
  const p = lireEnTete(brut);
  const corps = brut.replace(/^---[\s\S]*?\n---\r?\n?/, '');
  const langue = p.langue.toUpperCase();
  const { ticket } = origine(branche);
  const provenance = ticket ? `l'Espace Ti-Joe ou @ti-joe (ticket ${ticket})` : `GitHub (PR ${prNumero})`;

  const { results } = await notion(`/data_sources/${source}/query`, {
    filter: {
      and: [
        { property: 'Chemin', rich_text: { equals: p.chemin } },
        { property: 'Langue', select: { equals: langue } },
      ],
    },
    page_size: 5,
  });

  if (results.length === 0) {
    const date = new Date().toISOString().slice(0, 10);
    const entete = `Page publiée depuis ${provenance} et recopiée ici automatiquement le ${date} pour l'inventaire. La version officielle est sur le site (PR ${prNumero}). Pour la modifier, passez par l'Espace Ti-Joe ou modifiez cette page puis passez-la à « Approuvé ».`;
    const note = `Recopiée automatiquement depuis ${provenance}. Le texte ci-dessous reflète la PR ${prNumero}.`;
    const page = await notion('/pages', {
      parent: { type: 'data_source_id', data_source_id: source },
      icon: { type: 'emoji', emoji: /^(campagnes|campaigns)\//.test(p.chemin) ? '📣' : '📄' },
      properties: proprietes(p, prUrl, note),
      children: blocsPage(p, corps, entete),
    });
    return `créée : ${p.chemin} (${langue}) ${page.url ?? ''}`;
  }

  const ligne = results[0];
  const lienActuel = ligne.properties?.['Lien de la PR']?.url;
  const maj = { Statut: { status: { name: 'Publié' } } };
  if (!lienActuel) maj['Lien de la PR'] = { url: prUrl };
  await notion(`/pages/${ligne.id}`, { properties: maj }, 'PATCH');

  // La PR ne vient pas de cette page Notion : le texte Notion peut être en retard sur le site.
  if (lienActuel !== prUrl) {
    await notion('/comments', {
      parent: { page_id: ligne.id },
      rich_text: [
        seg(`Le texte de cette page a été modifié sur le site depuis ${provenance} : `),
        seg(`PR ${prNumero}`, { url: prUrl }),
        seg('. Le texte ci-dessous peut être en retard sur la version en ligne. Recopiez les changements avant de repasser la page à « Approuvé ».'),
      ],
    });
    return `mise à jour + commentaire : ${p.chemin} (${langue}) ${valeurTexte(ligne.properties?.Titre) || ''}`.trim();
  }
  return `mise à jour (Publié) : ${p.chemin} (${langue})`;
}

/** Menu fusionné : les lignes « Approuvé » de la base « Menu du site » passent à « Publié ». */
export async function publierMenu({ source, prUrl }) {
  const { results } = await notion(`/data_sources/${source}/query`, {
    filter: { property: 'Statut', status: { equals: 'Approuvé' } },
    page_size: 100,
  });
  for (const ligne of results) {
    await notion(`/pages/${ligne.id}`, { properties: { Statut: { status: { name: 'Publié' } }, 'Lien de la PR': { url: prUrl } } }, 'PATCH');
  }
  return `menu : ${results.length} ligne(s) passée(s) à Publié`;
}

/* ---------- Point d'entrée ---------- */

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { NOTION_TOKEN, NOTION_SOURCE, PR_NUMERO, PR_URL, PR_BRANCHE, FICHIERS = '', SIMULATION } = process.env;
  if (!NOTION_TOKEN && SIMULATION !== '1') {
    console.log('NOTION_TOKEN absent : recopie dans Notion désactivée (voir docs/runbooks/configurer-notion.md).');
    process.exit(0);
  }
  const liste = FICHIERS.split('\n').map((f) => f.trim()).filter(Boolean);
  const pages = pagesModifiees(liste).filter((f) => existsSync(join(RACINE, f)));
  const menuModifie = liste.includes('site/src/data/menu.json') && Boolean(process.env.NOTION_SOURCE_MENU);
  if (pages.length === 0 && !menuModifie) {
    console.log('Aucune page FR/EN ni menu modifié : rien à recopier.');
    process.exit(0);
  }
  let erreurs = 0;
  for (const f of pages) {
    try {
      console.log(await recopier(f, { source: NOTION_SOURCE, prNumero: `#${PR_NUMERO}`, prUrl: PR_URL, branche: PR_BRANCHE }));
    } catch (e) {
      erreurs++;
      console.log(`::error file=${f}::${e.message}`);
    }
  }
  if (menuModifie) {
    try {
      console.log(await publierMenu({ source: process.env.NOTION_SOURCE_MENU, prUrl: PR_URL }));
    } catch (e) {
      erreurs++;
      console.log(`::error file=site/src/data/menu.json::${e.message}`);
    }
  }
  process.exit(erreurs ? 1 : 0);
}
