/**
 * Médiathèque, côté navigateur : filtre des fiches et éditeur de point focal (ADR 0020).
 * L'éditeur ne modifie rien lui-même : il prépare la demande pour Ti-Joe (Espace Ti-Joe),
 * qui ouvre une PR, ou la ligne YAML à coller.
 */
const racine = document.querySelector<HTMLElement>('[data-mediatheque]');
if (racine) demarrer(racine);

/** Arrondit et borne une position en % (0 à 100). */
export function borner(v: number) {
  return Math.min(100, Math.max(0, Math.round(Number.isFinite(v) ? v : 50)));
}

function demarrer(racine: HTMLElement) {
  const T = JSON.parse(racine.dataset.textes ?? '{}') as { copie: string; copier: string; demande: string };
  const langue = racine.dataset.langue === 'en' ? 'en' : 'fr';
  const fiches = [...racine.querySelectorAll<HTMLElement>('[data-fiche]')];
  const filtre = racine.querySelector<HTMLInputElement>('[data-filtre]')!;
  const nombre = racine.querySelector<HTMLElement>('[data-nombre]')!;

  filtre.addEventListener('input', () => {
    const mots = filtre.value.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').split(/\s+/).filter(Boolean);
    let n = 0;
    for (const f of fiches) {
      const texte = (f.dataset.recherche ?? '').normalize('NFD').replace(/\p{M}/gu, '');
      const visible = mots.every((m) => texte.includes(m));
      f.hidden = !visible;
      if (visible) n++;
    }
    nombre.textContent = String(n);
  });

  const editeur = racine.querySelector<HTMLDialogElement>('[data-editeur]')!;
  const zone = editeur.querySelector<HTMLElement>('[data-zone]')!;
  const image = editeur.querySelector<HTMLImageElement>('[data-editeur-image]')!;
  const point = editeur.querySelector<HTMLElement>('[data-point]')!;
  const champX = editeur.querySelector<HTMLInputElement>('[data-x]')!;
  const champY = editeur.querySelector<HTMLInputElement>('[data-y]')!;
  const apercus = [...editeur.querySelectorAll<HTMLImageElement>('[data-apercu]')];
  const yaml = editeur.querySelector<HTMLElement>('[data-yaml]')!;
  const envoyer = editeur.querySelector<HTMLAnchorElement>('[data-envoyer]')!;
  const copier = editeur.querySelector<HTMLButtonElement>('[data-copier]')!;
  const nom = editeur.querySelector<HTMLElement>('[data-editeur-nom]')!;
  let id = '';
  let declencheur: HTMLElement | null = null;
  let x = 50;
  let y = 50;

  const afficher = () => {
    point.style.left = `${x}%`;
    point.style.top = `${y}%`;
    champX.value = String(x);
    champY.value = String(y);
    for (const a of apercus) a.style.objectPosition = `${x}% ${y}%`;
    yaml.textContent = `point_focal: { x: ${x}, y: ${y} }`;
    const demande = T.demande.replaceAll('{id}', id).replace(/x: 0, y: 0/, `x: ${x}, y: ${y}`);
    envoyer.href = `/${langue}/ti-joe/?demande=${encodeURIComponent(demande)}`;
    copier.textContent = T.copier;
  };
  const placer = (nx: number, ny: number) => {
    x = borner(nx);
    y = borner(ny);
    afficher();
  };

  for (const f of fiches) {
    f.querySelector('[data-modifier]')!.addEventListener('click', (e) => {
      declencheur = e.currentTarget as HTMLElement;
      id = f.dataset.id ?? '';
      nom.textContent = f.querySelector('h2')?.textContent ?? id;
      const src = f.dataset.grande ?? '';
      image.src = src;
      image.alt = f.querySelector('img')?.alt ?? '';
      for (const a of apercus) a.src = src;
      placer(Number(f.dataset.x), Number(f.dataset.y));
      editeur.showModal();
      zone.focus();
    });
  }

  zone.addEventListener('click', (e) => {
    const r = image.getBoundingClientRect();
    placer(((e.clientX - r.left) / r.width) * 100, ((e.clientY - r.top) / r.height) * 100);
  });
  zone.addEventListener('keydown', (e) => {
    const pas = e.shiftKey ? 10 : 2;
    const d: Record<string, [number, number]> = { ArrowLeft: [-pas, 0], ArrowRight: [pas, 0], ArrowUp: [0, -pas], ArrowDown: [0, pas] };
    if (!d[e.key]) return;
    e.preventDefault();
    placer(x + d[e.key][0], y + d[e.key][1]);
  });
  champX.addEventListener('change', () => placer(Number(champX.value), y));
  champY.addEventListener('change', () => placer(x, Number(champY.value)));
  copier.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(yaml.textContent ?? '');
      copier.textContent = T.copie;
    } catch {
      /* presse-papiers refusé : la ligne reste visible pour une copie manuelle */
    }
  });
  editeur.querySelector('[data-fermer]')!.addEventListener('click', () => editeur.close());
  editeur.addEventListener('close', () => declencheur?.focus());
}
