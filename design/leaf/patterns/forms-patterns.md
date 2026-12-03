# Forms Patterns

> Source: LEAF Confluence, page 435882143, version 39.

A form contains data entry fields that allow users to provide information or configure settings.

## Overview

### When to use

At BDC, forms are incredibly common in user interfaces. Their design and use continue to evolve as input methods become
smarter and handheld devices are used increasingly. Across our platforms, forms are mainly used for… :

- Signing up / logging in to an account
- Apply for a solution
- Update settings/information (e.g. change contact details)
- Get in touch
- Give feedback

### Respect the user

Forms are designed to collect information and guide people as easily as possible. To enable users to scan and complete
the form quickly, forms should:

- Respect the user’s privacy by asking only for information that is absolutely necessary.
- Group related tasks under section headings to provide more context and make the interface easier to navigate.
- Follow a logical and predictable order, for example, first name first, then surname.
- Allow users to stick to a single input method for as long as possible (i.e. do not force them to switch between the
  keyboard and the mouse several times within the same form).
- When designing, take into account password managers and browser features that auto-fill data for users

###### Quick Links

- Formatting
- Textfield anatomy
- Building a form

######

- Behaviour
- Errors and validations
- Accessibility

## Formatting

### Anatomy

![form-anatomy.png](assets/forms-patterns/form-anatomy-ae46c0f7.png)

1. **Header** (optional): A header title and description can provide the user with additional context or instructions.
2. **Form body**: The area where users enter information. Information can be entered into various types of fields,
   including text fields, tick boxes and many other types of fields.
3. **Label**: Helps users understand the meaning of the corresponding inputs.
4. **Text input**: Allows users to enter free-form text.
5. **Data input**: Information can also be entered via a variety of input fields (e.g. checkboxes, radio buttons,
   drop-down menus and selections, file uploaders, date pickers, etc.).
6. **Placeholder**: Provides contextual guidance, such as placeholder text, to help the user provide the correct
   information.
7. **Footer**: Provides actions that allow users to submit or cancel the data entered in the form. The number of actions
   may vary depending on different requirements.

### Alignment

Default forms are aligned with the layout grid columns. At BDC, left-alignment is always preferred, and this also
applies to forms.

![align-do.png](assets/forms-patterns/align-do-ac15a9f6.png)

Align all form fields to the left of the layout grid columns.

![align-dont.png](assets/forms-patterns/align-dont-7e6620d4.png)

Do not use centre alignment for form elements.

### Columns

**Single-column forms are quicker to complete than multi-column forms.** Multiple columns disrupt the user’s vertical
flow; with multiple columns, eyes move around a lot, significantly increasing the time taken to complete the form.

In a single-column form, eyes move in a natural direction, from top to bottom, one line at a time. This allows users to
follow a clear path. A single column is excellent for mobile devices, as screens are taller vertically and vertical
scrolling is a natural movement for mobile users.

**There are a few exceptions to this rule.** It is possible to place short, logically related fields on the same line,
for example:

- A telephone number and an extension number should be placed side by side.
- Fields for entering a town name, postcode and county name could also be placed side by side.

On mobile devices, form fields are always arranged in a single column.

![column-do.png](assets/forms-patterns/column-do-666525ed.png)

Although a single-column form is longer, it is easier to fill.

![column-dont.png](assets/forms-patterns/column-dont-0bfd648c.png)

On two columns, it is harder for the user to focus on each field.

### Spacing

Users will find it confusing if the fields are too close together. To ensure there is sufficient spacing between
elements, it is essential to follow the BDC guidelines.

#### Context

It is important to keep in mind that forms may appear as standalone pages or within modals, tiles or side panels. The
context of the form influences its layout. As a general rule, forms that appear as standalone pages can be more complex.

#### Margins

Vertical spacing between sections of the form also depends on whether the form is a standalone page or a container. As a
general rule, it is recommended to use 16px of spacing between each input field, 24px between sections, and 32px of
vertical spacing between the last input field and the button or group of buttons. Again, this varies depending on the
device and the specific forms involved.

![forms-spacing.png](assets/forms-patterns/forms-spacing-ed818f3d.png)

## Textfield anatomy

### Label

Label text is the text that tells users what information is expected in a form field. Writing clear label text is one of
the best ways to make a form more accessible. Labels should help users understand at a glance what information is
required.

It is important to avoid using full sentences to explain. A label is not a help text. BDC recommends writing concise and
clear labels (one or two words), so that users can quickly scan our forms.

![label-spacing.png](assets/forms-patterns/label-spacing-537ead19.png)

##### Top-aligned labels

Labels aligned at the top ensure that the text is close to the field, follow the natural reading direction and enable
forms to be completed quickly.

### Pre-fill and auto-fill

BDC is committed to making life as easy as possible for entrepreneurs. That is why, wherever possible, detecting and
pre-filling fields to reduce errors is always preferable. For example, pre-filling a country text field using
geolocation to determine the user’s location saves them time.

Furthermore, we must always ensure that our forms are compatible with data entry by using the browser function that
fills in the field based on previously entered values. According to a study by
[Google’s research](https://web.dev/learn/forms/autofill/?hl=en), auto-fill enables users to complete forms 30% faster.

### Help text

Help text is optional and provides relevant information to help the user enter the correct details into a field. It is
is positioned below the field and must always be visible, even when the field has focus. Help text is the preferred
method for assisting users, as it is always visible, allowing the user to refer to it without any extra effort.

For contextual or general ‘_nice to have_’ information, use a placeholder text or a tooltip.

![field-help.png](assets/forms-patterns/field-help-a824aa33.png)

##### Best practices

- Think of help text as crucial information that is secondary to the main text.
- Help texts should be as short and precise as possible.
- Only use help texts when it is really necessary, to avoid overwhelming the user.
- Never use a help text to replace a field’s label.
- The help text should never be longer than the field.

### Tooltips

Tooltips can be added inline following a form label to provide additional explanations to users who are unfamiliar with
a particular form field, for example to provide context. They can also explain a request that might seem unusual.

The content of the tooltip may include links to further information or references, which may also be included where
necessary. In certain situations where complex instructions or additional context would be appropriate, tooltips may be
used in addition to help text. However, users should not have to look for a tooltip to access information essential to
completing their task, such as the content of the form.

![tooltip.png](assets/forms-patterns/tooltip-d3837186.png)

At BDC, the ⓘ icon is used because it indicates additional information rather than essential details.

### Placeholder text

Placeholder text is text that appears within a field in a colour that contrasts less strongly with the text entered by
the user. It provides guidance or examples of what should be entered. As this text disappears as soon as the user starts
entering data, it must not contain any critical information.

![placeholder-text.png](assets/forms-patterns/placeholder-text-c9269a3e.png)

##### Best practices

- Placeholders do not appear by default in fields.
- This type of text can hinder user interaction and should only be added when necessary.
- Placeholder text should be as short as possible and should never exceed the length of the field.
- Use anonymous data as an example rather than using actual values.
- Do not use placeholder text to convey complex and lengthy requirements, such as password requirements.
- Placeholder text cannot replace field labels.

### Button

_Coming soon_

## Building a form

### Less is more

At BDC, we understand that every field we ask users to fill in requires a certain amount of effort. The greater the
effort needed to complete a form, the less likely users are to complete it. That is why the fundamental rule of form
design is: the shorter, the better – let’s get rid of all unnecessary fields.

It can be tempting to collect more data about our users during initial registration, but it is important to resist this
temptation. Every additional field added to a form increases the risk of losing a potential user. We must always ask
ourselves whether the information we gain from a field is worth losing new users. Remember that, once we have collected
a user’s contact details, we can always follow up by asking for further information.

### Mandatory and optional fields

Before adding optional fields, always ask yourself whether it is really necessary to include them in the form. Think
about the information you actually need, rather than the information you would like to obtain. Ideally, the number of
optional fields in your form should be close to zero.

If, for whatever reason, you need to include a few optional questions in a form, it is essential to make it clear to
users that these fields are optional:

![field-optional.png](assets/forms-patterns/field-optional-859f2828.png)

Identify optional fields rather than mandatory ones.

![field-mandatory.png](assets/forms-patterns/field-mandatory-30223035.png)

Do not use an asterisk (*) to indicate “mandatory”.

Avoid using too many optional fields. If a large number of optional fields are required, it is advisable to dedicate an
entire section to them in order to avoid excessive repetition.

### Field length

The length of a field should be proportional to the amount of information expected to be entered. The size of the field
acts as a visual cue. Users will know how much text to enter simply by looking at the field. As a general rule, fields
for postcodes and telephone numbers should be shorter than those for street addresses.

![postal-code-do.png](assets/forms-patterns/postal-code-do-647b4f36.png)

Field length is used as a visual constraint.

![postal-code-dont.png](assets/forms-patterns/postal-code-dont-b70bf473.png)

Only the field label indicates what type of content is expected.

##### Prevent “Flag effect”

Although the length of the field must correspond to the type of content in accordance with the principle of affordance,
it is essential to ensure that each line of text aligns with the form grid. Paying particular attention to this ensures
a more harmonious visual presentation and reduces user confusion. Exceptions may be unavoidable, but only when all other
possible options have been exhausted.

![Example of a field that adapts to the length of the content whilst maintaining the grid layout.](assets/forms-patterns/form-layout-a43fc015.png)

_Example of a field that adapts to the length of the content whilst maintaining the grid layout._

### Text fields

Text fields are the elements most commonly used in our forms.

![field-types.png](assets/forms-patterns/field-types-71684468.png)

##### Use the right component

|                          | **Usage**                                           | **Context**                                                    |
| ------------------------ | --------------------------------------------------- | -------------------------------------------------------------- |
| **Text field**           | Text fields allow you to enter free-form text data. | Name, address, postal code, city, business name, phone numbers |
| **Password field**       | Collect personal data by masking characters.        | Password, Social Insurance Number (SIN), banking details       |
| **Multiline text field** | To enter multiple lines of text.                    | Describe a project, add details, make comments                 |

##### Best practices

- Truncate data if it is too long to be displayed in full in the field.

### Data input

Allow users to choose from a set of predefined options. When designing, consider the number of options to be presented,
as well as the number of items the user may need to select. These factors will determine which component is most
appropriate. The most common selection controls are: checkboxes, radio buttons and drop-down lists.

_More coming soon._

### Building a long form

What is an appropriate length for a form? Unfortunately, there is no single answer. But here are a few techniques to
make longer forms less daunting.

#### Progressive disclosure

Use progressive disclosure to reveal any additional content that may appear based on the user’s previous selection. This
approach allows the user to focus on relevant information whilst streamlining workflows.

![Hidden field](assets/forms-patterns/hidden-80159ff5.png)

_Hidden field_

![Field is displayed based on user selection.](assets/forms-patterns/reveal-8d7ca745.png)

_Field is displayed based on user selection._

#### Multi-step forms

A multi-step form spreads the form fields across several screens and includes a progress indicator (vertical or
horizontal) so that the user can follow the process step by step. There must be a logical relationship between the
fields on each screen and a linear relationship between the sections.

This approach allows the form’s progress to be tracked throughout the process and enables users to return to a previous
step to review their submissions. soumissions.

_Add an image_

## Behaviour

### States

The following states are common states that can be applied to components when they are used in a form.

| **States**      | **When to use**                                                                                                                                                                                                                                   |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Empty (default) | When a user does not interact directly with the field. An active text input field may contain no content, placeholder text, or user-generated content.                                                                                            |
| Hover (focus)   | When a user navigates to or hovers over a field with the mouse, it gains _focus_, indicating that the user has successfully navigated to the component.                                                                                           |
| Active          | When a user has selected a field but has not yet entered any content.                                                                                                                                                                             |
| Filling         | When a user is actively entering content into the field.                                                                                                                                                                                          |
| Filled          | When a user has entered content into a field that is no longer selected.                                                                                                                                                                          |
| Disabled        | When the user is not permitted to interact with the field due to permissions, dependencies or prerequisites. The disabled state completely removes a component’s interactive functionality. The style is not subject to WCAG contrast compliance. |
| Error           | When the user's input is invalid or a required text field has not been completed. This condition requires a response from the user before the data can be submitted.                                                                              |

![field-states.png](assets/forms-patterns/field-states-89880e0f.png)

### Forms on mobile

Mobile users appreciate apps and websites that display a keyboard tailored to the input field. This feature saves them
effort. For example, when users need to enter a phone number, only the numeric keypad should be displayed. It is
essential to implement this functionality consistently across all our forms.

Seven types of input are relevant to form design:

- `input type="text"` displays the normal keyboard
- `input type="email"` displays the normal keyboard, adding "@" and ".com".
- `input type="tel"` displays the numeric keypad (0 to 9).
- `input type="number"` displays keyboard with numbers and symbols.
- `input type="date"` displays the device’s date picker.
- `input type="datetime"` displays the device's date and time selector.
- `input type="month"` displays the device’s month and year selector.

![keyboard-do.png](assets/forms-patterns/keyboard-do-f709a439.png)

A phone number field should display a numeric keypad.

![keyboard-dont.png](assets/forms-patterns/keyboard-dont-e0c46d60.png)

Do not display the standard keyboard with letters and numbers for a phone number field.

## Errors and validations

Users make mistakes. It’s inevitable. It’s essential to design a user interface that supports users when they do. Many
of our design principles are taken from
[Smashing Magazine](https://www.smashingmagazine.com/2018/08/best-practices-for-mobile-form-design/).

### Prevention is better than fixing

In other words, it is better to prevent users from making mistakes by applying constraints and offering suggestions. It
is possible to significantly reduce the number of errors or incorrectly entered data by imposing constraints on what can
be entered in the field.

### Validation rules

Although there may be cases where it is essential to use strict validation rules, in most cases, strict validation is a
sign of lazy programming. Displaying errors on screen when the user enters data in a format that differs slightly from
what is expected creates unnecessary friction. And this would have a negative impact on conversions.

For example, when a form asks users to provide information about their province and the user responds by typing the
abbreviation of their province instead of the full name (e.g. QC instead of Québec). The form must accept both formats,
and it is the developer’s responsibility to convert the data into a consistent format.

### Error messages

When writing error messages, aim to minimise the frustration users feel when they encounter a problem whilst using a
form. Here are some guidelines for writing effective error messages:

- **Never blame the user.** The way an error message is worded can have a significant impact on how users perceive it.
  An error message such as “You have entered an incorrect number” places all the blame on the user, who may then feel
  frustrated and abandon the application. A neutral or positive message is preferable. A neutral message might read
  “This number is incorrect”.
- **Avoid vague or general error messages.** Messages such as “Something went wrong. Please try again later” don’t tell
  users much. Users will wonder exactly what happened. Always try to explain the cause behind a problem. Ensure that
  users know how to correct errors.
- **Make sure error messages are human-readable.** Error messages such as ‘User input error: 0x100999’ are cryptic and
  intimidating for a user. Always write like a human, not a robot. Use human language and explain exactly what the user
  or the system did wrong and what the user needs to do to resolve the issue.

For more information, view…

### Display inline errors

Displaying errors at the top of a form can be counterproductive. Javier Bargas-Avila and Glenn Oberholzer conducted
[research into online form validation](https://www.researchgate.net/publication/221054469_Online_Form_Validation_Don%27t_Show_Errors_Right_Away)
and found that displaying all error messages at the top of the form places a heavy cognitive load on the user’s memory.
Users have to spend more time matching error messages with the fields requiring their attention.

It is preferable to place error messages _inline_. This positioning aligns with the user’s natural reading direction,
from top to bottom. Inline error messages should disappear once the form criteria have been met.

![inline error.png](assets/forms-patterns/inline-error-807e5d4e.png)

#### How to apply inline validation

- **Avoid displaying validation** _**inline**_ **when the field is focused.** In this case, as soon as the user taps a
  field, an error message appears. The error appears even if the field is completely empty. When an error message is
  displayed in the foreground, it can feel as though the form is scolding the user before they have even started filling
  it in.
- **Do not validate after every keystroke.** This approach not only increases the number of unnecessary validation
  attempts, but is also a source of frustration for users (who will likely see error messages before they have finished
  filling in the field). Ideally, wait between 500 and 1000 milliseconds after the user has stopped typing. Certain
  exceptions apply: there is no need to validate when the user is typing a password or when entering text into a field
  where the number of characters is limited.

### Client-side validation

The timing of displaying an error message is crucial. Displaying an error message only after the submit button has been
clicked is likely to frustrate users as they need to back up or look for the error. It is better not to wait until users
have completed the form; provide _feedback_ as data is entered.

Common user errors include the following

- Incorrect data formatting
- Leaving a required field blank
- Leaving a required field incomplete

_Add an image_

### Server-side validation

_Inline_ notifications come into play when there are server-side errors, i.e. when the user attempts to submit a form in
its entirety and the page reloads with the errors detected.

In such situations, an _inline_ notification should be used.

_Add an image_

##### Best practices (TO BE VALIDATED)

- When a user submits a form, disable the main action button to prevent duplicate submissions.
- If processing a form takes some time, let the user know by displaying a message and a progress indicator (for example,
  a spinner).

## Accessibility

_Coming soon_
