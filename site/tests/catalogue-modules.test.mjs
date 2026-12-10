// Catalogue des modules (docs/modules.md) : chaque module du site a sa fiche, et rien de plus.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const ici = new URL('.', import.meta.url);
const schema = await readFile(new URL('../src/content.config.ts', ici), 'utf8');
const rendu = await readFile(new URL('../src/components/Modules.astro', ici), 'utf8');
const doc = await readFile(new URL('../../docs/modules.md', ici), 'utf8');

const duSchema = [...schema.matchAll(/type: z\.literal\('([a-z-]+)'\)/g)].map((m) => m[1]);
const duRendu = [...rendu.matchAll(/case '([a-z-]+)':/g)].map((m) => m[1]);
const fiches = [...doc.matchAll(/^### .+ \(`([a-z-]+)`\)$/gm)].map((m) => m[1]);

test('chaque module du schéma est affiché par Modules.astro', () => {
  assert.deepEqual([...duSchema].sort(), [...duRendu].sort());
});
test('chaque module a sa fiche dans docs/modules.md', () => {
  const manquants = duSchema.filter((t) => !fiches.includes(t));
  assert.deepEqual(manquants, [], `Ajoutez une fiche « ### Nom (\`type\`) » dans docs/modules.md pour : ${manquants.join(', ')}`);
});
test('aucune fiche pour un module qui n\'existe plus', () => {
  assert.deepEqual(fiches.filter((t) => !duSchema.includes(t)), []);
});
test('le nombre annoncé de modules est juste', () => {
  assert.match(doc, new RegExp(`les ${duSchema.length} modules utilisables`));
});
