// Garde-fou (ADR 0029) : ce dépôt est public, le kit LEAF de BDC ne doit jamais y entrer.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const racine = execFileSync('git', ['rev-parse', '--show-toplevel'], { encoding: 'utf8' }).trim();
const suivis = execFileSync('git', ['ls-files'], { cwd: racine, encoding: 'utf8' }).split('\n').filter(Boolean);

test('aucun fichier du kit LEAF n’est suivi par Git', () => {
  const interdits = suivis.filter((f) =>
    /\.(woff2?|otf|ttf)$/i.test(f) ||
    /(^|\/)design-prive(\/|$)/.test(f) ||
    /leaf-tokens|leaf-kit|leaf-content|circularxx/i.test(f) ||
    /^site\/(public\/polices|src\/assets\/(marque|icones))\//.test(f),
  );
  assert.deepEqual(interdits, [], 'Fichiers du kit LEAF dans le dépôt public : retirez-les (ADR 0029).');
});

test('aucun jeton --bdc-* recopié dans le code du site', () => {
  const textes = suivis.filter((f) => f.startsWith('site/src/') && /\.(css|astro|ts|mjs|js)$/.test(f));
  const fautifs = textes.filter((f) => /--bdc-[a-z]/.test(readFileSync(join(racine, f), 'utf8')));
  assert.deepEqual(fautifs, [], 'Utilisez les variables --poc-* (ADR 0029).');
});
