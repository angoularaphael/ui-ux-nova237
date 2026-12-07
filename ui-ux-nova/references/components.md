# Components - states and rules

Use the project's components if they exist; these rules tell you what they must do. Prefer native elements: they bring keyboard support, semantics and form behavior for free.

## Contents
1. State matrix
2. Buttons and links
3. Forms and validation
4. Choice controls (checkbox, radio, switch, select)
5. Dialogs, drawers, bottom sheets
6. Menus, popovers, tooltips
7. Toasts and inline messages
8. Tabs and navigation
9. Tables and lists
10. Loading, empty and error states
11. Images and media
12. Utilities

## 1. State matrix

| State | Visual | Semantics |
|---|---|---|
| Default | Resting style | - |
| Hover | Small change (background tint, underline), only under `@media (hover: hover)` | - |
| Focus-visible | 2px outline, 3:1 contrast, 2px offset | Real focusable element |
| Active / pressed | Darker tint or `scale(0.98)` for 100ms | `aria-pressed` for toggle buttons |
| Disabled | Lower contrast (it's exempt from contrast rules, but must still be legible), `cursor: not-allowed` | `disabled` on native controls; explain why nearby if it isn't obvious |
| Loading | Pending indicator on the control, width unchanged | Result announced through a `role="status"` region (`aria-busy` alone is barely announced) |
| Error | Danger color **plus** icon and text | `aria-invalid="true"`, message linked with `aria-describedby` |
| Success | Confirmation near the content | `role="status"` message |
| Selected / current | Distinct background or marker, not color alone | `aria-selected`, `aria-current="page"`, `aria-checked` |
| Empty | Explanation + next action | - |

Check each component in every state before handoff. Missing states are the most common defect in generated UI.

## 2. Buttons and links

- `<button>` performs an action; `<a href>` goes somewhere. Never `<div onclick>`.
- Hierarchy: **one primary** button per view or section; secondary (outline or tonal); tertiary (text button). Destructive actions use the danger color only at the confirmation step, not everywhere.
- Label = verb + object, sentence case: "Create invoice", "Send message". Avoid "OK", "Submit", "Click here".
- Height 40-48px (44px minimum on touch), horizontal padding 16-24px, icon 16-20px with an 8px gap.
- Icon-only button: `aria-label` (or visually hidden text) and a tooltip for pointer users.
- Links inside body text are underlined (`text-underline-offset: 0.2em`). Link color alone isn't enough to distinguish them.
- Order: on the web, the primary action is on the right of a button group in dialogs and forms, or first in a vertical stack on mobile. Stay consistent across the product.

## 3. Forms and validation

**Structure**
- One column. Visible `<label>` above the field. A placeholder is an example, never the label.
- Group related fields with `<fieldset>` + `<legend>`. Mark optional fields "(optional)" rather than starring required ones, when most fields are required.
- Use the right `type` (`email`, `tel`, `url`, `number` only for real quantities), `inputmode`, and `autocomplete` (`name`, `email`, `tel`, `street-address`, `postal-code`, `cc-number`, `one-time-code`, `new-password`...).
- Size the field to its expected content (a postal code field is not full width).
- Don't ask for what you don't need. Each extra field costs completion.

**Validation timing**
1. Don't validate while the user is typing in a field for the first time.
2. Validate on `blur` once the field has been touched.
3. Once a field shows an error, re-validate on every `input`, so the error disappears as soon as it's fixed.
4. On submit: validate everything, move focus to the first invalid field. For long forms (6+ fields), show a summary at the top with links to each field.
5. Server errors are mapped back to their fields when possible.

**Error message**
- Under the field, with an icon, in `--danger`, linked by `aria-describedby`, and `aria-invalid="true"` on the input.
- Says how to fix it: "Enter a date after today", not "Invalid date".
- Never clears what the user typed (except passwords, if security requires it).
- Don't disable the submit button to signal an invalid form: let the user submit and show what's missing.

```html
<div class="field">
  <label for="email">Email</label>
  <input id="email" name="email" type="email" autocomplete="email"
         aria-describedby="email-hint email-error" aria-invalid="true">
  <p id="email-hint" class="field__hint">We send the receipt here.</p>
  <p id="email-error" class="field__error">Enter an email like name@example.com.</p>
</div>
```

## 4. Choice controls

- **Checkbox**: independent options, applied when the form is submitted.
- **Radio**: one choice among 2-5 visible options. Beyond that, a `<select>` or a combobox.
- **Switch**: on/off with **immediate** effect (a setting). If a Save button is needed, use a checkbox.
- **Select**: native `<select>` by default (accessible, native mobile picker). Build a custom listbox or combobox only when you need search or rich options, following the WAI-ARIA APG pattern.
- **Segmented control**: 2-4 short, mutually exclusive views; it's a radio group (`role="radiogroup"` or real radios).
- Hit area covers the label: clicking the text toggles the control.

## 5. Dialogs, drawers, bottom sheets

- Use a modal only when the task must interrupt. Otherwise, inline expansion or a new page.
- Native `<dialog>` + `showModal()`: inert background, Escape to close, top layer. Add a visible close button with an accessible name.
- Initial focus: the first field, or the least destructive action for a confirmation. Use the `autofocus` attribute inside the dialog.
- On close, focus returns to the element that opened it (check: browsers do this for `showModal()`, custom components must do it themselves).
- Title in an `<h2>`, linked with `aria-labelledby`.
- Width: 480-640px for forms and confirmations; full screen or bottom sheet under 640px viewport width.
- Never stack modals. Never open a modal on page load.
- Background scroll locked for modal dialogs only: `html:has(dialog:modal) { overflow: hidden; }` (`dialog[open]` would also match non-modal dialogs opened with `show()`).
- Unsaved changes: warn before closing.

## 6. Menus, popovers, tooltips

- **Menu / popover**: trigger with `aria-expanded` and `aria-controls`; closes on Escape, outside click and selection; focus returns to the trigger. The `popover` attribute (Baseline 2024) provides light dismiss and the top layer for free:
  ```html
  <button popovertarget="sort-menu">Sort</button>
  <div id="sort-menu" popover>...</div>
  ```
  Browsers expose the expanded state of a `popovertarget` button automatically; a custom JS trigger must keep `aria-expanded` up to date itself. Position it with CSS anchor positioning where supported, otherwise with the project's positioning utility.
- **Action menus** (`role="menu"`) need arrow-key navigation. If you can't implement it fully, use a simple list of buttons in a popover instead: it's accessible by default.
- **Tooltip**: supplementary text only (never essential info, never interactive content). Appears on hover **and** focus after 300-500ms, `aria-describedby` from the trigger. WCAG 1.4.13 requires all three: **dismissible** (Escape hides it without moving focus), **hoverable** (the pointer can move onto the tooltip without it disappearing: no gap, or a short hide delay of ~100ms) and **persistent** (it stays until hover or focus leaves, or the user dismisses it; no timeout). Not on disabled buttons (they don't receive focus) and not on touch, where the information must be visible otherwise.

## 7. Toasts and inline messages

- Prefer inline feedback next to the action. Toasts are for global, non-blocking events ("Message sent", "Connection restored").
- Container with `role="status"` (polite), present in the DOM before messages are added.
- Informational toasts stay at least 5s, pause on hover and focus, and have a close button. Errors never auto-dismiss.
- A toast with an action (Undo, Retry, View) does not disappear while the pointer or focus is inside it, and stays at least 10s otherwise. The action must be reachable by keyboard without hunting: offer a shortcut named in the toast ("Undo (Ctrl+Z)") or place the toast region early in the tab order. Never move focus into a toast on your own. Prefer a persistent inline Undo (in the list where the item was) when the action happens inside a list: nothing times out (WCAG 2.2.1).
- Reversible destructive action: hide the item at once, offer Undo, and only delete for real when the Undo option has expired or been dismissed.
- Position: bottom center on mobile (above the navigation bar), bottom right or top right on desktop. At most 3 visible.

## 8. Tabs and navigation

- **Tabs** switch views within a page: `role="tablist"`, `tab`, `tabpanel`, arrow keys between tabs, Tab moves into the panel. If each "tab" changes the URL, it's navigation: use links with `aria-current="page"`.
- **Main navigation**: `<nav aria-label="Main">`, current page marked with `aria-current="page"` and a visible marker other than color.
- Mobile: a bottom tab bar for 3-5 main destinations in apps; a menu button opening a full-screen or side panel for sites. The menu button has an accessible name and `aria-expanded`.
- Skip link "Skip to content" as the first focusable element.
- Breadcrumbs for hierarchies deeper than 2 levels.

## 9. Tables and lists

- Real `<table>` with `<th scope>` for tabular data. Not a grid of divs.
- Numbers right-aligned with `tabular-nums`; text left-aligned; units in the header, not in each cell.
- Sticky header (`position: sticky; top: 0`) for long tables. Zebra rows or 1px separators, not both.
- Sortable columns: button in the `<th>`, `aria-sort` on the sorted column.
- Row actions: visible on mobile (no hover-only), grouped in an overflow menu if there are more than 2.
- On small screens: horizontal scroll in a container with a visible edge shadow, or reflow each row into a card. Never shrink the text.
- Bulk selection: a checkbox per row plus a header checkbox (with an indeterminate state); show the selection count and bulk actions in a bar.
- Pagination or "load more" with the total count. Infinite scroll only for feeds, never if there's a footer to reach.

## 10. Loading, empty and error states

**Loading**
- Skeletons for content whose layout is known, matching the real layout (same heights) so nothing jumps. A gentle shimmer, or a static skeleton with reduced motion.
- Spinners for actions, inside the control that triggered them.
- Don't show any indicator for waits under ~300ms; once shown, keep it at least ~500ms to avoid flicker.

**Empty**
- Say what will appear here, why it's empty, and give the action that fills it: "No invoices yet. Create your first invoice to get paid." + button.
- Distinguish "nothing yet" (first use), "no results" (offer to clear the filters) and "all done" (a positive state).

**Error**
- Page-level: what happened, in plain language, what the user can do (retry, go back, contact), and preserve the context.
- 404: a link to the home page and a search; 500: a retry, no stack traces.
- Offline: a discreet banner, queued actions where possible.

## 11. Images and media

- `width` and `height` attributes (or `aspect-ratio`) on every image: no layout shift.
- `loading="lazy"` below the fold; the LCP image is not lazy and gets `fetchpriority="high"`.
- Modern formats (AVIF/WebP) with `srcset` and `sizes`.
- Consistent treatment: same radius, same aspect ratios per context (e.g., all cards 4:3), same color grading.
- Text on images: a scrim gradient or a solid panel behind the text, and a contrast check on the worst area of the image.
- Video: no autoplay with sound; muted autoplay only if decorative, with a pause control and respect for reduced motion.

## 12. Utilities

```css
.visually-hidden {
  position: absolute !important;
  width: 1px; height: 1px;
  padding: 0; margin: -1px;
  overflow: hidden; clip-path: inset(50%);
  white-space: nowrap; border: 0;
}

.skip-link { position: absolute; left: var(--space-4); top: -100px; z-index: var(--z-tooltip); }
.skip-link:focus { top: var(--space-4); }

/* Bigger hit area without changing the visual size */
.hit-area { position: relative; }
.hit-area::before { content: ""; position: absolute; inset: 50% auto auto 50%;
  width: max(100%, 44px); height: max(100%, 44px); transform: translate(-50%, -50%); }
```
