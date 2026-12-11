// Copie dans le site les fichiers du kit LEAF de BDC, s'ils sont présents (ADR 0029).
// Le kit vit dans un dépôt PRIVÉ (technorousseau/poc-bdc-leaf-prive), récupéré dans
// ../design-prive par les workflows (secret LEAF_JETON) ou à la main en local.
// Il ne doit jamais entrer dans ce dépôt public : les dossiers copiés sont dans .gitignore.
// Sans le kit, rien n'est copié et le site garde la police du système, le logo texte et nos icônes.
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const site = join(dirname(fileURLToPath(import.meta.url)), '..');
const kit = process.env.KIT_LEAF ?? join(site, '..', 'design-prive');
const cibles = {
  polices: join(site, 'public', 'polices'),
  marque: join(site, 'src', 'assets', 'marque'),
  icones: join(site, 'src', 'assets', 'icones'),
};

for (const c of Object.values(cibles)) rmSync(c, { recursive: true, force: true });

if (!existsSync(join(kit, 'leaf-kit'))) {
  console.log('[kit-leaf] Kit LEAF absent : police du système, logo texte et icônes du PoC.');
  process.exit(0);
}

const copier = (de, vers, filtre) => {
  mkdirSync(vers, { recursive: true });
  const fichiers = readdirSync(de).filter(filtre);
  for (const f of fichiers) cpSync(join(de, f), join(vers, f));
  return fichiers.length;
};

const n = {
  polices: copier(join(kit, 'polices'), cibles.polices, (f) => f.endsWith('.woff2')),
  marque: copier(join(kit, 'marque'), cibles.marque, (f) => f.endsWith('.svg')),
  icones: copier(join(kit, 'leaf-kit', 'icons'), cibles.icones, (f) => f.endsWith('.svg')),
};
console.log(`[kit-leaf] Kit LEAF copié : ${n.polices} polices, ${n.marque} logos, ${n.icones} icônes.`);
