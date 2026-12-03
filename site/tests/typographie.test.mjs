// Tests des normes de contenu appliquées au build (integrations/typographie.mjs).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { typographierHtml, typographierTexte } from '../integrations/typographie.mjs';

const N = ' ';
const page = (lang, corps) => `<!doctype html><html lang="${lang}-CA"><head><title>t</title></head><body>${corps}</body></html>`;

test('français : ponctuation, guillemets, pourcentages, montants, tirets', () => {
  assert.equal(typographierTexte('Exemple : suite ! « Bonjour »', 'fr'), 'Exemple: suite! «Bonjour»');
  assert.equal(typographierTexte('25 % et 25%', 'fr'), `25${N}% et${N}25${N}%`);
  assert.equal(typographierTexte('100 000,99 $', 'fr'), `100${N}000,99${N}$`);
  assert.equal(typographierTexte('avant — après', 'fr'), `avant${N}– après`);
});

test('anglais : pourcentages et tirets', () => {
  assert.equal(typographierTexte('Up 25 % now – really', 'en'), `Up${N}25% now—really`);
});

test('nombres, dates et civilités insécables', () => {
  assert.equal(typographierTexte('10 entreprises en 2010, le 23 novembre 2017', 'fr'), `10${N}entreprises en${N}2010, le${N}23${N}novembre${N}2017`);
  assert.equal(typographierTexte('M. Tremblay', 'fr'), `M.${N}Tremblay`);
});

test('structure : téléphones, mots composés, Mme, liens et documents, <b>, title des images', async () => {
  const h = await typographierHtml(page('fr', '<p>Mme Denham au 1-888-463-6232 du centre-ville. <a href="https://exemple.ca/r.pdf">Rapport</a> et <a href="/fr/a-propos/">nous</a>.</p><b>x</b><img src="i.png" alt="Usine"><script>var a = "x : y";</script>'));
  assert.ok(h.includes(`M<sup>me</sup>${N}Denham`));
  assert.ok(h.includes('<span class="insecable">1-888-463-6232</span>'));
  assert.ok(h.includes('<span class="insecable">centre-ville</span>'));
  assert.ok(h.includes(`target="_blank" rel="noopener noreferrer">Rapport</a>${N}(PDF)`));
  assert.ok(h.includes('<a href="/fr/a-propos/">nous</a>'));
  assert.ok(h.includes('<strong>x</strong>'));
  assert.ok(h.includes('title="Usine"'));
  assert.ok(h.includes('var a = "x : y";'), 'les scripts ne sont pas touchés');
});
