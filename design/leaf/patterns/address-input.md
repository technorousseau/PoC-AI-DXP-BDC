# Address input

> Source: LEAF Confluence, page 3873538161, version 3.

`Figma Pattern` figma: REleased |
[Open in Figma ↗](https://www.figma.com/design/yIZowLmxb9InCV7ZKLRk2L/LEAF-Components?m=auto&node-id=22324-1411&t=vRX31akHTZJ3dYSv-1)

> Address input is one of the most complex and error-prone form patterns in digital products. It consist of a group of
> fields that collect address details from entrepreneurs.

![Address pattern.png](assets/address-input/address-pattern-9f13e073.png)

**On this page**

## Overview

The address pattern is a set of input fields intuitively laid out to collect address information. Entrepreneurs can
enter their country, street address, city, province and postal code information. On this page we details our
recommendations for designing and implementing address input.

## Best practices

### Familiar formatting

Display content in a way that aligns with entrepreneur' expectations and familiar patterns. Reflect how information is
typically structured in their region to improve clarity and understanding. Be mindful that certain fields such as postal
codes may require specific formatting, and that field order may differ from the default layout. Always use appropriate
labels and correctly structured address fields to support form completion and reduce errors.

### Country field placement

Always position the country field first in forms when its value impacts the structure, format, or availability of
subsequent fields.

![country first.png](assets/address-input/country-first-0c09af7b.png)

## Behaviors

### Autosuggest

Each region should use an address format tailored to its standards, adapting dynamically based on the selected country.
Autosuggest can streamline this process by offering address suggestions as the entrepreneur types, sourced from Canada
Post AdressComplete. Entrepreneurs can then select the correct option, reducing errors and speeding up form completion.

![Autosuggest.png](assets/address-input/autosuggest-ce10c0da.png)

### Autocomplete

Automatically populate the remaining address fields (e.g., city, province, postal code) after the entrepreneur finishes
typing or selects an option from the autosuggest list. Maintain support for free-form input to accommodate addresses
that may not appear in the database.

![Autocomplete.png](assets/address-input/autocomplete-a695139d.png)

## Related Components

- To select an address, use the Address field
- For a country or province, use the Select field
- The dropdown of the autosuggest, uses the Popover component
