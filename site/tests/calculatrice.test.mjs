// Calculatrice de prêt (ADR 0023) : formule des versements égaux.
import { test } from 'node:test';
import assert from 'node:assert/strict';

// Même formule que src/scripts/calculatrice.ts (le script du navigateur ne s'importe pas dans Node).
const versementMensuel = (m, t, a) => { const n = Math.round(a * 12); const i = t / 100 / 12; return i === 0 ? m / n : (m * i) / (1 - Math.pow(1 + i, -n)); };

test('prêt sans intérêt : capital divisé par le nombre de mois', () => {
  assert.equal(versementMensuel(12000, 0, 1), 1000);
});
test('prêt de 100 000 $ à 6 % sur 10 ans : 1 110,21 $ par mois', () => {
  assert.equal(versementMensuel(100000, 6, 10).toFixed(2), '1110.21');
});
