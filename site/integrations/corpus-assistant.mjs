/**
 * Corpus de l'assistant du site (docs/adr/0019-assistant-du-site.md).
 * Après le build, lit le contenu principal (<main>) de chaque page FR et EN publiée et écrit
 * dist/assistant/corpus.json : une entrée par section (titre h1/h2 + texte). La fonction
 * Lambda de l'assistant lit ce fichier dans le compartiment S3 du site : l'assistant répond
 * donc toujours avec le contenu en ligne, sans autre étape de publication.
 */
import { rehype } from 'rehype';
import { readdir, readFile, writeFile, mkdir } from 'node:fs/promises';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const IGNORER = new Set(['script', 'style', 'noscript', 'svg', 'nav', 'form', 'button', 'template']);
const BLOC = new Set(['p', 'li', 'h1', 'h2', 'h3', 'h4', 'td', 'th', 'dd', 'dt', 'blockquote', 'figcaption', 'br', 'div', 'section']);
/** Pages sans contenu utile pour répondre (recherche, Espace Ti-Joe, variantes de test, erreurs). */
const EXCLUES = /^(?:variantes\/|ab\/|(?:fr|en)\/(?:ti-joe|recherche|search|mediatheque|media-library|sante-du-site|site-health)\/|404)/;
const LONGUEUR_MAX = 1500;

function texteDe(noeud) {
  if (noeud.type === 'text') return noeud.value;
  if (noeud.type !== 'element' && noeud.type !== 'root') return '';
  if (noeud.type === 'element' && (IGNORER.has(noeud.tagName) || noeud.properties?.hidden != null || noeud.properties?.ariaHidden === 'true')) return '';
  const interieur = (noeud.children ?? []).map(texteDe).join('');
  return noeud.type === 'element' && BLOC.has(noeud.tagName) ? `\n${interieur}\n` : interieur;
}

const propre = (t) => t.replace(/[  ]/g, ' ').replace(/[ \t]+/g, ' ').replace(/\s*\n\s*/g, '\n').replace(/\n{2,}/g, '\n').trim();

function trouver(noeud, test) {
  if (test(noeud)) return noeud;
  for (const e of noeud.children ?? []) {
    const r = trouver(e, test);
    if (r) return r;
  }
  return null;
}

/** Découpe <main> en sections : chaque h1 ou h2 ouvre une section. Exporté pour les tests. */
export function sectionsDe(html) {
  const arbre = rehype().parse(html);
  const main = trouver(arbre, (n) => n.type === 'element' && n.tagName === 'main');
  const h1 = main && trouver(main, (n) => n.type === 'element' && n.tagName === 'h1');
  const titrePage = h1 ? propre(texteDe(h1)) : '';
  if (!main) return { titrePage, sections: [] };
  const sections = [];
  let courante = { titre: titrePage, morceaux: [] };
  const parcourir = (n) => {
    if (n.type !== 'element' && n.type !== 'root') return;
    if (n.type === 'element' && IGNORER.has(n.tagName)) return;
    if (n.type === 'element' && (n.tagName === 'h1' || n.tagName === 'h2')) {
      if (courante.morceaux.length) sections.push(courante);
      courante = { titre: propre(texteDe(n)), morceaux: [] };
      return;
    }
    const feuille = !(n.children ?? []).some((e) => e.type === 'element' && (['h1', 'h2'].includes(e.tagName) || trouver(e, (x) => x.type === 'element' && ['h1', 'h2'].includes(x.tagName))));
    if (feuille) courante.morceaux.push(texteDe(n));
    else for (const e of n.children ?? []) parcourir(e);
  };
  for (const e of main.children ?? []) parcourir(e);
  if (courante.morceaux.length) sections.push(courante);
  return {
    titrePage,
    sections: sections
      .map((s) => ({ titre: s.titre, texte: propre(s.morceaux.join('\n')).slice(0, LONGUEUR_MAX) }))
      .filter((s) => s.texte.length > 40),
  };
}

/** Deux sections (FR, EN) par centre d'affaires, sans lien de page. Exporté pour les tests. */
export function sectionsCentre(c) {
  return [
    {
      url: '', langue: 'fr', page: 'Centres d\'affaires', titre: `Centre d'affaires de ${c.nom.fr}`,
      texte: `Adresse : ${c.adresse.fr}. Téléphone : ${c.telephone}. ${c.bcm.titre.fr} : ${c.bcm.nom}.`,
    },
    {
      url: '', langue: 'en', page: 'Business centres', titre: `${c.nom.en} business centre`,
      texte: `Address: ${c.adresse.en}. Phone: ${c.telephone}. ${c.bcm.titre.en}: ${c.bcm.nom}.`,
    },
  ];
}

async function* pages(dossier, racine = dossier) {
  for (const e of await readdir(dossier, { withFileTypes: true })) {
    const chemin = join(dossier, e.name);
    if (e.isDirectory()) yield* pages(chemin, racine);
    else if (e.name === 'index.html') yield relative(racine, chemin).split(sep).join('/');
  }
}

export default function corpusAssistant() {
  return {
    name: 'corpus-assistant',
    hooks: {
      'astro:build:done': async ({ dir, logger }) => {
        const racine = fileURLToPath(dir);
        const corpus = [];
        for await (const fichier of pages(racine)) {
          if (!/^(fr|en)\//.test(fichier) || EXCLUES.test(fichier)) continue;
          const html = await readFile(join(racine, fichier), 'utf8');
          if (/<meta http-equiv="refresh"/i.test(html)) continue; // redirections
          const langue = fichier.slice(0, 2);
          const url = `/${fichier.replace(/index\.html$/, '')}`;
          const { titrePage, sections } = sectionsDe(html);
          for (const s of sections) corpus.push({ url, langue, page: titrePage, titre: s.titre, texte: s.texte });
        }
        // Centres d'affaires pilotes (source unique : src/data/centres/*.json).
        const dossierCentres = fileURLToPath(new URL('../src/data/centres/', import.meta.url));
        for (const f of (await readdir(dossierCentres)).filter((n) => n.endsWith('.json')).sort()) {
          const c = JSON.parse(await readFile(join(dossierCentres, f), 'utf8'));
          corpus.push(...sectionsCentre(c));
        }
        await mkdir(join(racine, 'assistant'), { recursive: true });
        await writeFile(join(racine, 'assistant', 'corpus.json'), JSON.stringify({ genere: new Date().toISOString(), sections: corpus }));
        logger.info(`${corpus.length} sections écrites dans assistant/corpus.json`);
      },
    },
  };
}
