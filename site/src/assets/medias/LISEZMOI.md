# Médiathèque du site (DAM léger)

Chaque image est accompagnée d'un fichier YAML du même nom (`usine-fabrication.jpg` +
`usine-fabrication.yml`). Le schéma est validé au build (`src/content.config.ts`) :

```yaml
fichier: ./usine-fabrication.jpg
titre: Usine de fabrication
alt_fr: Illustration d'une usine avec ses cheminées au lever du soleil
alt_en: Illustration of a factory with its chimneys at sunrise
region: national
secteur: manufacturier
mots_cles: [usine, fabrication]
droits: { source: Banque d'images X, licence: usage web illimité }
expiration: 2027-12-31
point_focal: { x: 45, y: 50 }   # en % depuis le coin supérieur gauche
```

- Au build, chaque image est convertie en AVIF et WebP, en plusieurs largeurs.
- Le point focal garde le sujet visible quel que soit le recadrage (16:9, carré, portrait).
- On le règle dans la page Médiathèque du site (/fr/mediatheque/), puis Ti-Joe ouvre la PR.
- Une image expirée n'est plus affichée et le contrôle de contenu le signale.

Voir docs/adr/0020-mediatheque.md et docs/runbooks/mediatheque.md.
