# Initial and Empty States

> Source: LEAF Confluence, page 2219573314, version 4.

Partially stable

The empty state component informs entrepreneurs when a section has no content, no search results, or is experiencing
longer-than-normal loading, often accompanied by an icon. This is a chance to offer helpful context or guidance that
supports entrepreneurs in moving forward with their task.

![empty state.png](assets/initial-and-empty-states/empty-state-8646d78b.png)

### Best Practices

Empty states should:

- Clearly communicate the reason for the empty state to help orient entrepreneurs (e.g., no results, not yet populated,
  or loading).
- Use plain, empowering language that supports entrepreneurs to move their experience foward.
- Maintain a positive tone, never make entrepreneurs feel unsuccessful or at fault.
- Provide clear steps for activating the product or feature.
- Use illustrations/pictograms thoughtfully, following the illustration guidelines.
- Include only one call-to-action button.

### Behavior

#### Loading

A loading state may briefly appear before the empty state message is shown. Once loading finishes, the spinner fades out
and is replaced by content.

Empty state messages are centered within their container and transition smoothly from the loading state.

#### Breakpoints

Empty states remain centered within their container across all viewport sizes.

- On narrow viewports that are 576px and smaller, the empty state component spans the full device width, minus 32px
  (space-400) of padding on each side.
- On wide viewports between 576px and 992px, typically on desktop and tablet, the empty state component should occupy 8
  columns.
- On desktop viewports that are 992px or larger, the empty state component should occupy 4 columns.

### Content Guidelines

#### Subtitle

Empty state subtitle should:

- Use the subtitle to clarify or expand on the empty state or item title
- Write in a conversational tone that includes natural language elements like “the,” “a,” and “an.”

#### Call-to-action

Buttons represent the most important actions you want entrepreneurs to take, and should be used intentionally to guide
them forward.

- Buttons should be clear and predictable, entrepreneurs should always understand what will happen when they click.
  Avoid using misleading labels that could create confusion or break trust.
- Buttons should lead with a strong, action-oriented verb that clearly communicates what the entrepreneur is expected to
  do. To provide enough context, use a **v**erb + noun format, except for common actions like **Save**, **Close**,
  **Cancel**, or **OK**, where simpler labels are appropriate.

| ✓ Do - Clear filters - Start new search |
| --------------------------------------- |

| ✗ Don't - Retry - Search again |
| ------------------------------ |

- Make button labels easy to scan by removing unnecessary words and avoiding articles like “the,” “a,” or “an.”

| ✓ Do - Clear filters - Start new search |
| --------------------------------------- |

| ✗ Don't - Clear the filters - Start a new search |
| ------------------------------------------------ |

### Accessibility

Empty state illustrations are treated as decorative images, meaning they use an empty `alt` attribute and are ignored by
assistive technologies like screen readers.

### Availability

| Platform | Available |
| -------- | --------- |
| Web      |           |
| Angular  |           |
| iOS      | n/a       |
| Android  | n/a       |
