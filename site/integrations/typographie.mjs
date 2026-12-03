/**
 * Normes de contenu BDC.ca appliquées automatiquement au site généré (docs/normes-contenu.md).
 * Les personnes qui rédigent (Notion, Ti-Joe) n'ont pas à saisir d'espaces insécables :
 * cette étape les pose après le build, sur chaque page HTML.
 *  - FR : pas d'espace avant : ; ! ? ni à l'intérieur des guillemets « »; « 100 % » et
 *    « 100 000,99 $ » avec insécables; tiret demi-cadratin entouré d'espaces.
 *  - EN : « 100% » sans espace; tiret cadratin sans espace.
 *  - Nombres insécables avec le mot qui suit ou qui précède (dates comprises).
 *  - Mots composés et numéros de téléphone jamais coupés (classe .insecable).
 *  - M., Mme, Dr suivis d'une insécable; « Mme » avec exposant (M<sup>me</sup>).
 *  - Dernier mot court d'un paragraphe lié au précédent (pas de mot orphelin).
 *  - Liens externes et documents dans un nouvel onglet; « (PDF) » après un lien de document.
 *  - <b> devient <strong>; title = alt pour les images qui n'en ont pas.
 */
import { rehype } from 'rehype';
import { visitParents, SKIP } from 'unist-util-visit-parents';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const NBSP = ' ';
const IGNORER = new Set(['script', 'style', 'code', 'pre', 'textarea', 'noscript', 'svg']);
const SANS_BALISE = new Set(['title', 'option', 'textarea']); // n'acceptent pas de <span>
const DOCUMENTS = { pdf: 'PDF', doc: 'Word', docx: 'Word', xls: 'Excel', xlsx: 'Excel', ppt: 'PowerPoint', pptx: 'PowerPoint' };

/** Règles caractère par caractère, sans changer la structure. */
export function typographierTexte(t, langue) {
  let s = t;
  // Nombres : insécable avec le mot (ou %, $) qui suit, et avec le mot qui précède.
  s = s.replace(/(\d)[ ](?=[\p{L}%$])/gu, `$1${NBSP}`);
  s = s.replace(/(\p{L})[ ](?=\d)/gu, `$1${NBSP}`);
  // Civilités : M. Denham, Mme Denham, Dr Denham.
  s = s.replace(/(^|[\s(])(M\.|Mme|Mmes|Mlle|Dre?)[ ](?=\p{Lu})/gu, `$1$2${NBSP}`);
  if (langue === 'fr') {
    s = s.replace(/(\d)[ ](?=\d{3}(?!\d))/g, `$1${NBSP}`); // 100 000
    s = s.replace(/(\d)%/g, `$1${NBSP}%`); // 100 %
    s = s.replace(/(\d)\$/g, `$1${NBSP}$`); // 100 $
    s = s.replace(/(\S)[   ]+([:;!?»])/g, '$1$2'); // pas d'espace avant la ponctuation
    s = s.replace(/^[ \u00A0\u202F]+([:;!?»])/, '$1'); // idem au début d'un nœud (texte après une balise)
    s = s.replace(/«[   ]+/g, '«');
    s = s.replace(/[  ][—–][  ]/g, `${NBSP}– `); // tiret demi-cadratin, espaces
  } else {
    s = s.replace(/(\d)[   ]+%/g, '$1%'); // 100%
    s = s.replace(/[  ][—–][  ]/g, '—'); // tiret cadratin sans espace
  }
  return s;
}

// Segments à ne jamais couper, et « Mme » à mettre en exposant.
const SEGMENTS = /(?<![\p{L}\d-])((?:1-)?\d{3}-\d{3}-\d{4})(?![\d-])|(?<![\p{L}\d-])([\p{L}\d]+(?:-[\p{L}\d]+)+)(?![\p{L}\d-])|(?<![\p{L}])(Mmes?|Mlle)(?= )/gu;

function decouper(valeur) {
  const noeuds = [];
  let dernier = 0;
  for (const m of valeur.matchAll(SEGMENTS)) {
    if (m.index > dernier) noeuds.push({ type: 'text', value: valeur.slice(dernier, m.index) });
    if (m[3]) {
      noeuds.push({ type: 'text', value: 'M' }, { type: 'element', tagName: 'sup', properties: {}, children: [{ type: 'text', value: m[3].slice(1) }] });
    } else {
      noeuds.push({ type: 'element', tagName: 'span', properties: { className: ['insecable'] }, children: [{ type: 'text', value: m[0] }] });
    }
    dernier = m.index + m[0].length;
  }
  if (!noeuds.length) return null;
  if (dernier < valeur.length) noeuds.push({ type: 'text', value: valeur.slice(dernier) });
  return noeuds;
}

function texteDe(n) {
  return n.type === 'text' ? n.value : (n.children ?? []).map(texteDe).join('');
}

export function typographierArbre() {
  return (arbre) => {
    const html = arbre.children.find((n) => n.tagName === 'html');
    const langue = (html?.properties?.lang ?? 'fr').toString().startsWith('en') ? 'en' : 'fr';

    visitParents(arbre, (noeud, ancetres) => {
      if (noeud.type === 'element' && IGNORER.has(noeud.tagName)) return SKIP;
      if (noeud.type === 'element') {
        const p = noeud.properties;
        if (noeud.tagName === 'b') noeud.tagName = 'strong';
        if (noeud.tagName === 'img' && p.alt && !p.title) p.title = p.alt;
        if (noeud.tagName === 'a' && typeof p.href === 'string') {
          const ext = /\.(pdf|docx?|xlsx?|pptx?)(?:[?#]|$)/i.exec(p.href)?.[1]?.toLowerCase();
          const externe = /^https?:\/\//.test(p.href) && !/^https?:\/\/([\w-]+\.)*pocbdc\.info(\/|$)/.test(p.href);
          if (externe || ext) { p.target = '_blank'; p.rel = ['noopener', 'noreferrer']; }
          if (ext) {
            const parent = ancetres.at(-1);
            const i = parent.children.indexOf(noeud);
            const mention = ` (${DOCUMENTS[ext]})`;
            const suivant = parent.children[i + 1];
            if (!(suivant?.type === 'text' && suivant.value.trimStart().startsWith(mention.trim())) && !texteDe(noeud).includes(mention.trim())) {
              parent.children.splice(i + 1, 0, { type: 'text', value: mention.replace(' ', NBSP) });
            }
          }
        }
        return;
      }
      if (noeud.type !== 'text') return;
      noeud.value = typographierTexte(noeud.value, langue);
    });

    // Découpage (spans insécables, exposants), hors des balises qui n'acceptent que du texte.
    visitParents(arbre, 'text', (noeud, ancetres) => {
      const parent = ancetres.at(-1);
      if (ancetres.some((a) => a.type === 'element' && (IGNORER.has(a.tagName) || SANS_BALISE.has(a.tagName)))) return;
      if (parent.type === 'element' && parent.tagName === 'span' && parent.properties?.className?.includes('insecable')) return;
      const nouveaux = decouper(noeud.value);
      if (!nouveaux) return;
      const i = parent.children.indexOf(noeud);
      parent.children.splice(i, 1, ...nouveaux);
      return i + nouveaux.length;
    });

    // Mot orphelin : dernier mot court d'un paragraphe lié au précédent.
    visitParents(arbre, 'element', (noeud) => {
      if (noeud.tagName !== 'p') return;
      const dernierTexte = [...noeud.children].reverse().find((c) => c.type === 'text' && c.value.trim());
      if (!dernierTexte || texteDe(noeud).trim().split(/\s+/).length < 4) return;
      dernierTexte.value = dernierTexte.value.replace(/ (\S{1,10}\s*)$/u, `${NBSP}$1`);
    });
  };
}

const processeur = rehype().use(typographierArbre);

export async function typographierHtml(html) {
  return String(await processeur.process(html));
}

/** Intégration Astro : passe sur toutes les pages générées à la fin du build. */
export default function typographie() {
  return {
    name: 'normes-contenu',
    hooks: {
      'astro:build:done': async ({ dir, logger }) => {
        const racine = fileURLToPath(dir);
        let n = 0;
        async function parcourir(d) {
          for (const e of await readdir(d, { withFileTypes: true })) {
            const p = join(d, e.name);
            if (e.isDirectory()) { if (!['_astro', 'pagefind'].includes(e.name)) await parcourir(p); }
            else if (e.name.endsWith('.html')) {
              const html = await readFile(p, 'utf8');
              if (/^<!doctype html><title>Redirecting to:/.test(html)) continue;
              await writeFile(p, await typographierHtml(html));
              n++;
            }
          }
        }
        await parcourir(racine);
        logger.info(`Normes de contenu appliquées à ${n} pages`);
      },
    },
  };
}
