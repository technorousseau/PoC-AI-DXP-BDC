# Date Selection

> Source: LEAF Confluence, page 2939125761, version 16. The original interactive Storybook example is not included in
> this portable snapshot.

`Figma Pattern` figma: REleased |
[Open in Figma ↗](https://www.figma.com/design/yIZowLmxb9InCV7ZKLRk2L/Leaf-Components?node-id=15582-358)

The date selection patterns is used entrepreneurs need to select a specific date or time period. These patterns ensure
date input is consistent, accessible, and optimized for common use cases.

![single date.png](assets/date-selection/single-date-e11516c3.png)

## Overview

Selecting date should be consistent across BDC’ websites and applications. On this page we details our recommendations
for designing and implementing date selection.

## Use Cases

### Single date

This allows entrepreneur to enter a specific date or select one from a calendar.

- The text field allows entrepreneurs to enter a date using the keyboard
- A calendar lets them select a date

![single date.png](assets/date-selection/single-date-e11516c3.png)

##### When to use

- Find an event on a specific day
- Select a date for a callback

##### Useful to know

Labels should simply reflect the task being completed, such as selecting a start date or end time.

![single date 1.png](assets/date-selection/single-date-1-452176ef.png)

### Date range

Use this to let entrepreneurs select a range of dates.

- Offering multiple ways to select a date range gives entrepreneurs greater flexibility. Text fields support setting
  large or custom ranges, and the calendar offers an intuitive way to define a narrower timeframe.

![date range.png](assets/date-selection/date-range-326643aa.png)

##### When to use

- When a entrepreneur need to search for events on multiple days

##### Useful to know

Unavailable dates should be styled with the disabled text color token.

![date range 1.png](assets/date-selection/date-range-1-191b74d3.png)

Invalid date entries should revert to the previously selected date.

![date range 2.png](assets/date-selection/date-range-2-507dfc6c.png)

### Date list

Use this to let entrepreneurs select either a specific date or a date range from presets.

- The date list provides entrepreneurs with suggested dates, making selection faster when predictable options are
  sufficient.

![date list.png](assets/date-selection/date-list-c12d0c15.png)

##### When to use

- Use the date list for tasks where a templated set of dates is sufficient.

##### Useful to know

Set a default date range in the text field preview based on the most common entrepreneur scenario.

![date list 1.png](assets/date-selection/date-list-1-645dde8b.png)

Single dates should appear first, with date ranges displayed below in ascending order by range size.

![date list 2.png](assets/date-selection/date-list-2-077c7cb6.png)

### Date of birth

Use this to let entrepreneurs enter their date of birth.

- Explicit labels and separate fields for day, month, and year reduces birth date format confusion.

![date of birth.png](assets/date-selection/date-of-birth-b29a6fed.png)

##### Useful to know

Customizing text field widths to the length of each birth date value helps reduce ambiguity by cueing entrepreneurs to
enter month numbers and a full year.

![date of birth 1.png](assets/date-selection/date-of-birth-1-854452b8.png)

Text fields support faster input by letting desktop users remain on the keyboard and mobile users avoid navigating menu
wheels.

![date of birth 2.png](assets/date-selection/date-of-birth-2-a1461bb0.png)

## Related Components

- To select a date, use the calendar inside a popup component
- For a date field, use the text field
- The dropdown of the date list uses the menu component
