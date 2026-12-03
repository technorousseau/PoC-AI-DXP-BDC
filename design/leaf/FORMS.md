# Turn a form wireframe into a LEAF prototype

This guide helps turn a wireframe (image, sketch or description) into a LEAF prototype. It complements `AGENTS.md`;
allowed props, variants, sizes and states always come from `components/`. See `patterns/forms-patterns.md` for broader
form design guidance.

## Approach

1. List each item in the wireframe: headings, fields, choice groups, messages and buttons.
2. Map each item to a component using the table below. If nothing matches, do not invent a component: record the gap
   using `GAPS.md` and tell the user.
3. Read each selected component's contract and reproduce its anatomy, classes and ARIA attributes.
4. Apply spacing and colors using only the `--bdc-*` variables in `leaf-tokens.css`.
5. Use the checklist at the end of this guide.

## Map the wireframe to components

| Wireframe item                                      | Component                                           | Contract                                                  |
| --------------------------------------------------- | --------------------------------------------------- | --------------------------------------------------------- |
| Single-line text field (name, email, phone)         | Text Field                                          | `components/text-field.md`                                |
| Multi-line text field                               | Text Area                                           | `components/textarea.md`                                  |
| Password                                            | Password Field                                      | `components/password-field.md`                            |
| Date                                                | Date Field                                          | `components/date-field.md`                                |
| Dollar amount                                       | Dollar Field                                        | `components/dollar-field.md`                              |
| Search                                              | Search Field                                        | `components/search-field.md`                              |
| Dropdown                                            | Select                                              | `components/select.md`                                    |
| Single choice (radio buttons)                       | Choice List containing Radio Button                 | `components/choice-list.md`, `components/radio-button.md` |
| Multiple choices (checkboxes)                       | Choice List containing Checkbox                     | `components/choice-list.md`, `components/checkbox.md`     |
| Standalone checkbox (consent)                       | Checkbox                                            | `components/checkbox.md`                                  |
| Error below a field                                 | Field's `errorText` prop (rendered by Inline Error) | `components/inline-error.md`                              |
| Help text below a field                             | Field's `helperText` prop                           | Field contract                                            |
| Page-level message (success, warning, global error) | Alert                                               | `components/alert.md`                                     |
| Submit or cancel button                             | Button                                              | `components/button.md`                                    |

## Composition rules

- A field provides its own label, help and error: do not redraw them around it. Use its contract props (`optional`,
  `helperText`, `errorText`, `disabled`, `readOnly`, `compact`, `labelHidden`, `tooltip`).
- A choice group is a Choice List containing Radio Button or Checkbox components; it supplies the group label and error.
- Mark optional fields with `optional`; required fields are the default.
- Show a field error only after interaction or a submit attempt, never when the page first opens.
- Use one vertical column, left-aligned fields and spacing from `--bdc-space-*` tokens.
- Use one primary submit button; use another Button variant for secondary actions.
- Choose variants and sizes from the Contract, not conflicting names in the Usage section; see `GAPS.md`.

## Components not covered

Combobox, Address Field, Slider, Switch, File Upload and Calendar do not have contracts in this kit. If the wireframe
requires one, report the gap and suggest the closest covered component (for example Select instead of Combobox), without
inventing markup.

## Checklist

- Every wireframe item maps to a kit component or a reported gap.
- No hard-coded colors, dimensions or fonts: use `--bdc-*` variables.
- Every field has a visible label (or `labelHidden` with an accessible label) and a unique `id`.
- Required states exist: rest, visible focus, disabled and error.
- Error and help messages are linked to the field with `aria-describedby`, as described in the contract.
- The entire form can be completed and submitted using a keyboard.
