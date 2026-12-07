# Motion - values and recipes

Rule zero: motion explains a change (origin, result, relationship, confirmation). If you can't say which one, don't animate.

## Contents
1. Easing and duration tokens
2. Reduced motion, done right
3. Recipes: success confirmation, emphasis, fade and blur, elastic, mask reveal, staged entrance, backdrop, dialog in/out, height, view transitions
4. JavaScript-driven animation
5. Performance checklist

## 1. Tokens

```css
:root {
  --dur-1: 120ms;   /* press, toggle, hover */
  --dur-2: 200ms;   /* dropdown, popover, tooltip */
  --dur-3: 300ms;   /* modal, drawer, sheet */
  --dur-4: 400ms;   /* page / view */

  --ease-out:    cubic-bezier(0.22, 1, 0.36, 1);   /* entrances, most UI */
  --ease-in:     cubic-bezier(0.64, 0, 0.78, 0);   /* exits only */
  --ease-in-out: cubic-bezier(0.65, 0, 0.35, 1);   /* moves within the screen */
  --ease-spring: cubic-bezier(0.34, 1.3, 0.64, 1);  /* fallback: small overshoot */
}

/* Damped spring (damping ratio 0.68), about 5% overshoot, settles cleanly.
   linear() is supported in Chrome 113+, Firefox 112+, Safari 17.2+. */
@supports (transition-timing-function: linear(0, 1)) {
  :root {
    --ease-spring: linear(0, 0.075, 0.244, 0.442, 0.629, 0.785, 0.901, 0.979, 1.026, 1.048,
                          1.054, 1.05, 1.041, 1.03, 1.02, 1.012, 1.005, 1.001, 0.999, 0.997,
                          0.997, 0.997, 0.998, 0.998, 1);
  }
}
```

- Use `--ease-spring` with 300-400ms: a spring needs time to settle.
- The fallback must live in the variable, as above. Writing `transition-timing-function: var(--ease-out); transition-timing-function: var(--ease-spring);` does **not** work: a declaration containing `var()` is always accepted at parse time, so the second one wins and falls back to `ease` when `linear()` is unsupported.
- Never `ease` or `linear` for UI movement (except progress bars and spinners). `ease-in` on an entrance feels sluggish.

## 2. Reduced motion, done right

Design the motion as an enhancement: the static state is the default and fully usable.

```css
/* Default: no spatial motion. */
.panel { opacity: 1; }

@media (prefers-reduced-motion: no-preference) {
  .panel { transition: transform var(--dur-2) var(--ease-out), opacity var(--dur-2) var(--ease-out); }
}

@media (prefers-reduced-motion: reduce) {
  /* Keep short crossfades: they carry state without movement. */
  .panel { transition: opacity 120ms linear; }
}
```

Safety net, only for third-party or legacy CSS you can't fix at the source. It also cuts the short crossfades above, so don't combine it with them; and it exempts essential indicators:

```css
@media (prefers-reduced-motion: reduce) {
  /* Excludes the marked element and its children (a spinner often animates a child <circle>). */
  :where(*):not([data-motion="essential"], [data-motion="essential"] *),
  :where(*):not([data-motion="essential"], [data-motion="essential"] *)::before,
  :where(*):not([data-motion="essential"], [data-motion="essential"] *)::after {
    animation-duration: 1ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 1ms !important;
    scroll-behavior: auto !important;
  }
}
```

With `reduce`: no parallax, no autoplaying video or carousel, no scroll-linked movement, no springs. Loading indicators are essential: mark them `data-motion="essential"` and prefer a slow opacity pulse to a spin.

In JS: `const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;`

## 3. Recipes

### 3.1 Success confirmation (button state machine)

The button itself carries the visual feedback: idle → pending → success or error → idle. Width stays fixed and the label stays readable. Screen readers get the result from the `role="status"` region: that is what is announced. `aria-busy` on a button is barely conveyed by assistive technology, so treat it as a styling hook, not as the announcement.

```html
<button class="btn" type="submit" data-state="idle">
  <span class="btn__label">Save changes</span>
  <svg class="btn__icon" aria-hidden="true" viewBox="0 0 24 24" width="18" height="18">
    <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.5"
          stroke-linecap="round" stroke-linejoin="round" pathLength="1"/>
  </svg>
</button>
<p class="visually-hidden" role="status" id="save-status"></p>
```

```css
.btn { display: inline-grid; grid-template-areas: "stack"; place-items: center; min-height: var(--tap, 44px); }
.btn > * { grid-area: stack; }          /* label and icon share one cell: no width change */
.btn__icon { opacity: 0; }
.btn__icon path { stroke-dasharray: 1; stroke-dashoffset: 1; }
.btn[data-state="pending"] { cursor: progress; }
.btn[data-state="pending"] .btn__label { opacity: 0.6; }
.btn[data-state="success"] .btn__label { opacity: 0; }
.btn[data-state="success"] .btn__icon { opacity: 1; }
.btn[data-state="success"] .btn__icon path { stroke-dashoffset: 0; }

@media (prefers-reduced-motion: no-preference) {
  .btn__label, .btn__icon { transition: opacity var(--dur-1) var(--ease-out); }
  .btn__icon path { transition: stroke-dashoffset 280ms var(--ease-out) 60ms; }
}
```

```js
async function save(button, request) {
  if (button.dataset.state === "pending") return;            // no double submit
  const status = document.getElementById("save-status");
  button.dataset.state = "pending";
  button.setAttribute("aria-busy", "true");
  try {
    await request();                                         // success only after the server says so
    button.dataset.state = "success";
    status.textContent = "Changes saved.";
    setTimeout(() => (button.dataset.state = "idle"), 2000);
  } catch (err) {
    button.dataset.state = "idle";
    status.textContent = "";
    showFieldOrFormError(err);                               // next to the cause, input preserved
  } finally {
    button.removeAttribute("aria-busy");
  }
}
```

Don't use the `disabled` attribute while pending: it kicks keyboard focus off the button, so a keyboard or screen reader user loses their place. The early `return` is enough to block duplicates. `.visually-hidden` is defined in `components.md`.

### 3.2 Emphasis of the active element

Scale and lift without moving neighbors (transform doesn't affect layout). Animate the opacity of a pseudo-element's shadow, not `box-shadow` itself.

```css
.card { position: relative; border-radius: var(--radius-lg); }
.card::after {
  content: ""; position: absolute; inset: 0; border-radius: inherit;
  box-shadow: var(--shadow-3); opacity: 0; pointer-events: none;
}
/* aria-selected is only valid on option, tab, row or gridcell roles. For a selectable card that is a
   button, use aria-pressed; for the current item in a set of links, aria-current. */
.card[aria-pressed="true"], .card[aria-current="true"], .card:focus-visible { outline: 2px solid var(--focus-ring); outline-offset: 2px; }

@media (hover: hover) and (prefers-reduced-motion: no-preference) {
  .card { transition: transform var(--dur-1) var(--ease-out); }
  .card::after { transition: opacity var(--dur-1) var(--ease-out); }
  .card:hover { transform: translateY(-2px); }
  .card:hover::after { opacity: 1; }
}
```

Scale above 1.03 on a card blurs its text. For a list, emphasize only the hovered or selected item, never all of them.

### 3.3 Fade and blur in

For small, new elements only (toasts, chips, a revealed line of text). Blur costs GPU on large areas.

```css
@media (prefers-reduced-motion: no-preference) {
  .fade-blur-in { animation: fade-blur-in var(--dur-2) var(--ease-out) both; }
}
@keyframes fade-blur-in {
  from { opacity: 0; filter: blur(4px); transform: translateY(4px); }
  to   { opacity: 1; filter: blur(0);   transform: none; }
}
```

### 3.4 Elastic toggle (spring)

```css
/* <button class="switch" role="switch" aria-checked="false" aria-labelledby="..."><span class="switch__thumb"></span></button> */
.switch { inline-size: 44px; block-size: 26px; padding: 0; border: 0; border-radius: var(--radius-full); background: var(--border-strong); }
.switch__thumb { display: block; inline-size: 20px; block-size: 20px; margin: 3px; border-radius: 50%; background: white; }
.switch[aria-checked="true"] { background: var(--accent); }
.switch[aria-checked="true"] .switch__thumb { transform: translateX(18px); }

@media (prefers-reduced-motion: no-preference) {
  .switch { transition: background-color var(--dur-1) var(--ease-out); }
  .switch__thumb {
    transition: transform 350ms var(--ease-spring);
  }
}
```

The track is 44x26px: wrap it with its visible label in one clickable row to reach a 44px target. Use a `<button role="switch" aria-checked>` with a visible label, or a native checkbox styled as a switch. A switch applies instantly; if the change needs a Save button, use a checkbox.

### 3.5 Mask reveal

Content stays in the DOM and readable by assistive technology; only the paint is clipped.

```css
@media (prefers-reduced-motion: no-preference) {
  .reveal { animation: reveal 400ms var(--ease-out) both; }
}
@keyframes reveal {
  from { clip-path: inset(0 100% 0 0); }
  to   { clip-path: inset(0 0 0 0); }
}
```

Use it for one headline or one image per view, not for body text. For a scroll-triggered version, add the class from an `IntersectionObserver` (`threshold: 0.2`), once, and never hide content that is already in the viewport at load.

### 3.6 Staged entrance (stagger)

```html
<ul class="stagger">
  <li style="--i: 0">...</li>
  <li style="--i: 1">...</li>
</ul>
```

```css
@media (prefers-reduced-motion: no-preference) {
  .stagger > * {
    animation: rise var(--dur-3) var(--ease-out) both;
    animation-delay: calc(min(var(--i, 0), 6) * 40ms);   /* capped at 240ms */
  }
}
@keyframes rise { from { opacity: 0; transform: translateY(8px); } }
```

Order: structure (containers) → primary content → secondary details. Only on first appearance, never on every re-render or filter change.

### 3.7 Backdrop blur

```css
dialog::backdrop {
  background: oklch(0.2 0.02 var(--brand-h, 255) / 0.55);
}
@supports (backdrop-filter: blur(1px)) {
  dialog::backdrop {
    background: oklch(0.2 0.02 var(--brand-h, 255) / 0.35);
    backdrop-filter: blur(6px);
  }
}
```

Blur radius 4-12px. Without support, a more opaque overlay does the same job. Blur is a visual cue only: modal behavior comes from `showModal()`.

### 3.8 Dialog entrance and exit (no library)

```css
dialog {
  opacity: 0;
  transform: translateY(8px) scale(0.98);
  transition:
    opacity 180ms var(--ease-in),
    transform 180ms var(--ease-in),
    overlay 180ms allow-discrete,
    display 180ms allow-discrete;
}
dialog[open] {
  opacity: 1;
  transform: none;
  transition-duration: 280ms;
  transition-timing-function: var(--ease-out);
}
@starting-style {
  dialog[open] { opacity: 0; transform: translateY(8px) scale(0.98); }
}
dialog::backdrop { opacity: 0; transition: opacity 180ms, overlay 180ms allow-discrete, display 180ms allow-discrete; }
dialog[open]::backdrop { opacity: 1; }
@starting-style { dialog[open]::backdrop { opacity: 0; } }

@media (prefers-reduced-motion: reduce) {
  dialog, dialog[open] { transform: none; transition-duration: 120ms; }
  dialog::backdrop, dialog[open]::backdrop { transition-duration: 120ms; }
  @starting-style { dialog[open] { transform: none; } }
}
```

`@starting-style` and `display ... allow-discrete` are Baseline 2024: in older browsers the dialog appears and disappears without animation, which is fine. The `overlay` property is Chromium-only at the time of writing: in Firefox and Safari the dialog leaves the top layer immediately on close, so the exit animation may be cut short. Accept it; don't add JS timers to fake it. The same pattern works for `[popover]` with `:popover-open`.

On mobile, a bottom sheet comes up from below: `translateY(100%)` → `none`, 300ms `--ease-out`.

### 3.9 Height: auto (accordion, disclosure)

```css
.collapse { display: grid; grid-template-rows: 0fr; }
.collapse > .collapse__inner { overflow: hidden; }
.collapse[data-open="true"] { grid-template-rows: 1fr; }
@media (prefers-reduced-motion: no-preference) {
  .collapse { transition: grid-template-rows var(--dur-2) var(--ease-out); }
}
```

Use `<details>`/`<summary>` when the content can be native. Content inside a closed panel must also be hidden from focus (`inert` on the inner element while closed).

### 3.10 View transitions (page or state change)

```js
function update(fn) {
  if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) return fn();
  document.startViewTransition(fn);
}
```

```css
::view-transition-old(root), ::view-transition-new(root) { animation-duration: 250ms; }
.product-thumb { view-transition-name: product-hero; }   /* unique per page */
```

Same-document view transitions work in Chrome, Edge, Safari 18+ and Firefox 144+. For multi-page sites, `@view-transition { navigation: auto; }` (Chrome and Safari). Always progressive: without support, the change is instant.

## 4. JavaScript-driven animation

Prefer CSS. When you need JS (sequencing, values computed at runtime), use the Web Animations API, not a library:

```js
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
el.animate(
  reduce
    ? [{ opacity: 0 }, { opacity: 1 }]
    : [{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "none" }],
  { duration: reduce ? 120 : 240, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "both" }
);
```

If the project already has Framer Motion / Motion, GSAP or similar, use it with the same durations and easings, and its reduced-motion hook (`useReducedMotion`, `gsap.matchMedia`).

FLIP (First, Last, Invert, Play) for list reordering: measure positions before and after the DOM change, animate the `transform` difference. Don't animate `top`/`left`.

## 5. Performance checklist

- Only `transform` and `opacity` in animations that run often. `filter` and `clip-path` only on small or one-off elements.
- `will-change` only during the animation, on a few elements, never as a global rule.
- No animation on page load that delays LCP: the hero text and image appear immediately; decoration can animate after.
- Scroll effects: `animation-timeline: view()` (Chrome, Safari 26+) as a progressive enhancement, or `IntersectionObserver`. Never a `scroll` event listener that changes styles on every frame.
- Test on a mid-range phone or with CPU throttling x4: no dropped frames on the main interactions. Interactions must stay under 200ms INP.
