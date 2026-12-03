# LEAF kit a32.0.0-t7.11.0

This kit describes BDC's LEAF design system. It is generated from LEAF code (@leaf/angular 32.0.0, @leaf/design-tokens 7.11.0); do not edit it.

## Files

- `leaf-tokens.css`: `--bdc-*` design tokens, including responsive, dark-theme, fluid-grid and motion values.
- `components/`: one contract per component (`components/button.md`, `components/text-field.md`, `components/checkbox.md`, `components/textarea.md`, `components/select.md`, `components/choice-list.md`, `components/radio-button.md`, `components/password-field.md`, `components/date-field.md`, `components/search-field.md`, `components/dollar-field.md`, `components/inline-error.md`, `components/alert.md`).
- `patterns/index.md`: LEAF interaction patterns and their illustrations.
- `icons/INDEX.md`: the index of the included LEAF SVG icons.
- `FORMS.md`: guide to turning a form wireframe into a prototype. Read it first for form tasks.
- `GAPS.md`: known differences between the code and documentation.
- `manifest.json`: source versions and file checksums.

## Rules

1. Import `leaf-tokens.css` and use its `--bdc-*` variables. Do not hard-code colors, dimensions or fonts.
2. Use only the components, props, values and states described in `components/`. If a Contract conflicts with its Usage
   section, the Contract is authoritative.
3. Reproduce the contract's anatomy and token bindings for each part, variant, size and state.
4. Consult `patterns/index.md` for design guidance. A documented pattern does not imply that all of its components are
   covered by this kit; follow the component contracts when they differ.
5. Reuse the SVGs in `icons/`. Give meaningful icons an accessible name and hide decorative icons from assistive
   technology.
6. Follow the accessibility rules in each contract and Usage section, including visible focus and ARIA attributes.
7. If a need is not covered by a contract, do not invent one: report the gap using the format in `GAPS.md`.
8. No React or Angular component code is included. Implement components in the project's technology using the contracts.

For dark mode, apply `.bdc-theme-dark` to an element below the document root. For fluid-grid scaling, apply
`.grid-fluid` to a container. Fluid overrides follow LEAF's imported SCSS source; the separately published fluid CSS
differs for one radius token.
