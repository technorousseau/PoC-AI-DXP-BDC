/** Calculatrice de prêt (ADR 0023) : formule des versements égaux, rien n'est envoyé. */
import { mesurer } from './mesure';

/** Versement mensuel d'un prêt de « montant » à « tauxAnnuel » % sur « annees » ans. Exporté pour les tests. */
export function versementMensuel(montant: number, tauxAnnuel: number, annees: number) {
  const n = Math.round(annees * 12);
  const i = tauxAnnuel / 100 / 12;
  return i === 0 ? montant / n : (montant * i) / (1 - Math.pow(1 + i, -n));
}

for (const section of document.querySelectorAll<HTMLElement>('[data-calculatrice]')) {
  const langue = section.dataset.calculatrice === 'en' ? 'en-CA' : 'fr-CA';
  const argent = new Intl.NumberFormat(langue, { style: 'currency', currency: 'CAD' });
  const form = section.querySelector<HTMLFormElement>('[data-calculatrice-form]')!;
  const resultat = section.querySelector<HTMLElement>('[data-resultat]')!;
  const erreur = section.querySelector<HTMLElement>('[data-erreur]')!;
  let mesure = false;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const d = new FormData(form);
    const [montant, taux, annees] = ['montant', 'taux', 'duree'].map((k) => Number(d.get(k)));
    const ok = montant > 0 && taux >= 0 && taux <= 30 && annees >= 1 && annees <= 30;
    erreur.hidden = ok;
    resultat.hidden = !ok;
    if (!ok) return;
    const v = versementMensuel(montant, taux, annees);
    section.querySelector('[data-versement]')!.textContent = argent.format(v);
    section.querySelector('[data-interets]')!.textContent = argent.format(v * Math.round(annees * 12) - montant);
    // Une seule mesure par visite de page (aucun montant n'est envoyé).
    if (!mesure) { mesure = true; mesurer({ event: 'ressource_outil_utilise', outil: 'calculatrice-pret' }); }
  });
}
