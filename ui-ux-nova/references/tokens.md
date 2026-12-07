# Design tokens - starter set

Use this only when the project has no token system, or to fill gaps in one. Match the project's existing naming if there is one (`--color-primary`, `theme.colors.primary`, Tailwind `theme.extend`...). The values below are the source of truth; translate them, don't reinvent them.

## Contents
1. Full starter file
2. Palette: how it was built and how to adapt it
3. Type scale
4. Spacing, radius, shadow, z-index
5. Dark mode
6. Tailwind mapping

## 1. Full starter file

```css
/* tokens.css - set --brand-h to your brand hue (0-360) and you are done. */
:root {
  color-scheme: light dark;

  /* Hue: 25 red/orange, 60 amber, 145 green, 200 teal, 255 blue, 300 violet, 330 pink */
  --brand-h: 255;

  /* Neutrals, slightly tinted toward the brand hue */
  --gray-0:   oklch(0.99  0.003 var(--brand-h));
  --gray-50:  oklch(0.975 0.005 var(--brand-h));
  --gray-100: oklch(0.95  0.007 var(--brand-h));
  --gray-200: oklch(0.91  0.009 var(--brand-h));
  --gray-300: oklch(0.85  0.011 var(--brand-h));
  --gray-400: oklch(0.70  0.013 var(--brand-h));
  --gray-500: oklch(0.56  0.015 var(--brand-h));
  --gray-600: oklch(0.50  0.016 var(--brand-h));
  --gray-700: oklch(0.40  0.016 var(--brand-h));
  --gray-800: oklch(0.30  0.014 var(--brand-h));
  --gray-900: oklch(0.22  0.012 var(--brand-h));

  /* Brand */
  --brand-100: oklch(0.95 0.03 var(--brand-h));
  --brand-500: oklch(0.62 0.17 var(--brand-h));
  --brand-600: oklch(0.47 0.17 var(--brand-h));
  --brand-700: oklch(0.41 0.16 var(--brand-h));

  /* Semantic roles - components use these, never the ramps directly.
     light-dark(light, dark) follows color-scheme (Baseline 2024). */
  --bg:            light-dark(var(--gray-0),   oklch(0.17 0.010 var(--brand-h)));
  --surface:       light-dark(var(--gray-50),  oklch(0.21 0.012 var(--brand-h)));
  --surface-2:     light-dark(var(--gray-100), oklch(0.25 0.014 var(--brand-h)));
  --text:          light-dark(var(--gray-900), oklch(0.95 0.005 var(--brand-h)));
  --text-muted:    light-dark(var(--gray-600), oklch(0.74 0.012 var(--brand-h)));
  --border:        light-dark(var(--gray-200), oklch(0.30 0.014 var(--brand-h))); /* decorative dividers only */
  --border-strong: light-dark(var(--gray-500), oklch(0.56 0.014 var(--brand-h))); /* input borders: 3:1 */
  --accent:        light-dark(var(--brand-600), oklch(0.74 0.14 var(--brand-h)));
  --accent-hover:  light-dark(var(--brand-700), oklch(0.80 0.12 var(--brand-h)));
  --accent-subtle: light-dark(var(--brand-100), oklch(0.28 0.05 var(--brand-h)));
  --on-accent:     light-dark(white, oklch(0.17 0.010 var(--brand-h)));
  --focus-ring:    var(--accent);

  --success: light-dark(oklch(0.50 0.13 150), oklch(0.75 0.14 150));
  --warning: light-dark(oklch(0.53 0.12 65),  oklch(0.80 0.13 75));
  --danger:  light-dark(oklch(0.52 0.19 27),  oklch(0.72 0.16 25));
  --info:    var(--accent);

  /* Typography */
  --font-display: "Your Display", ui-serif, Georgia, serif;
  --font-body: "Your Body", ui-sans-serif, system-ui, sans-serif;
  --font-mono: ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace;

  /* Fluid scale: 320px viewport (base 16px, ratio 1.2) -> 1280px (base 18px, ratio 1.25) */
  --step--1: clamp(0.8333rem, 0.8111rem + 0.1111vw, 0.9rem);     /* 13.3 -> 14.4px */
  --step-0:  clamp(1rem, 0.9583rem + 0.2083vw, 1.125rem);        /* 16.0 -> 18.0px */
  --step-1:  clamp(1.2rem, 1.1312rem + 0.3438vw, 1.4063rem);     /* 19.2 -> 22.5px */
  --step-2:  clamp(1.44rem, 1.3341rem + 0.5297vw, 1.7578rem);    /* 23.0 -> 28.1px */
  --step-3:  clamp(1.728rem, 1.5716rem + 0.7821vw, 2.1973rem);   /* 27.6 -> 35.2px */
  --step-4:  clamp(2.0736rem, 1.8493rem + 1.1216vw, 2.7466rem);  /* 33.2 -> 43.9px */
  --step-5:  clamp(2.4883rem, 2.1734rem + 1.5748vw, 3.4332rem);  /* 39.8 -> 54.9px */

  --leading-tight: 1.15;
  --leading-snug: 1.3;
  --leading-body: 1.6;
  --measure: 65ch;

  /* Spacing (4px base) */
  --space-1: 0.25rem;  /* 4  */
  --space-2: 0.5rem;   /* 8  */
  --space-3: 0.75rem;  /* 12 */
  --space-4: 1rem;     /* 16 */
  --space-5: 1.5rem;   /* 24 */
  --space-6: 2rem;     /* 32 */
  --space-7: 3rem;     /* 48 */
  --space-8: 4rem;     /* 64 */
  --space-9: 6rem;     /* 96 */
  --space-10: 8rem;    /* 128 */
  --section-gap: clamp(var(--space-8), 8vw, var(--space-10));

  /* Shape */
  --radius-sm: 4px;
  --radius-md: 8px;
  --radius-lg: 12px;
  --radius-xl: 16px;
  --radius-full: 9999px;

  /* Elevation: layered, low opacity, tinted with the hue */
  --shadow-tint: 0.25 0.03 var(--brand-h);
  --shadow-1: 0 1px 2px oklch(var(--shadow-tint) / 0.08), 0 1px 1px oklch(var(--shadow-tint) / 0.04);
  --shadow-2: 0 2px 4px oklch(var(--shadow-tint) / 0.06), 0 4px 12px oklch(var(--shadow-tint) / 0.08);
  --shadow-3: 0 4px 8px oklch(var(--shadow-tint) / 0.06), 0 12px 32px oklch(var(--shadow-tint) / 0.12);

  /* Layers */
  --z-dropdown: 100;
  --z-sticky: 200;
  --z-overlay: 300;
  --z-modal: 400;
  --z-toast: 500;
  --z-tooltip: 600;

  /* Motion - see motion.md */
  --dur-1: 120ms;
  --dur-2: 200ms;
  --dur-3: 300ms;
  --ease-out: cubic-bezier(0.22, 1, 0.36, 1);
  --ease-in: cubic-bezier(0.64, 0, 0.78, 0);
  --ease-in-out: cubic-bezier(0.65, 0, 0.35, 1);

  /* Layout */
  --container: 1240px;
  --gutter: clamp(var(--space-4), 4vw, var(--space-7));
  --tap: 44px;
}

/* Theme switch: the OS preference applies by default (color-scheme: light dark).
   A manual choice sets data-theme on <html>. */
:root[data-theme="light"] { color-scheme: light; }
:root[data-theme="dark"]  { color-scheme: dark; --shadow-tint: 0 0 0; }
@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) { --shadow-tint: 0 0 0; } }

/* Base - in a layer so utility classes (Tailwind or your own) can always override it */
@layer base {
  html { font-family: var(--font-body); font-size: 100%; line-height: var(--leading-body);
         color: var(--text); background: var(--bg); -webkit-text-size-adjust: 100%;
         scroll-padding-top: var(--space-9); }
  h1, h2, h3 { font-family: var(--font-display); line-height: var(--leading-tight); text-wrap: balance; }
  h1 { font-size: var(--step-5); letter-spacing: -0.02em; }
  h2 { font-size: var(--step-4); letter-spacing: -0.015em; }
  h3 { font-size: var(--step-2); }
  p { max-width: var(--measure); text-wrap: pretty; }
  :focus-visible { outline: 2px solid var(--focus-ring); outline-offset: 2px; }
  img, video { max-width: 100%; height: auto; }
  .container { width: min(100% - 2 * var(--gutter), var(--container)); margin-inline: auto; }
}
```

Each semantic role holds both themes in one place with `light-dark()` (Chrome 123+, Firefox 120+, Safari 17.5+), so there is no second copy to keep in sync. If the project must support older browsers, use plain light values in `:root` and repeat the dark values in `:root[data-theme="dark"]` and in `@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) { ... } }`.

## 2. Palette: how it was built and how to adapt it

- **Set `--brand-h` on `:root` only.** The roles are computed there; redefining `--brand-h` on a nested element does not recolor `--accent` below it. For a differently colored section, redefine the role variables themselves on that section.
- **OKLCH** has perceptually uniform lightness: the same L gives roughly the same perceived brightness at any hue. That is why one `--brand-h` variable can drive the whole palette.
- **Tested**: `scripts/palette-check.mjs` checks 25 semantic pairs per theme (text, muted text, accent, input border and the three status colors on `--bg`, `--surface` and `--surface-2`; the button label on `--accent` and `--accent-hover`; accent and text on `--accent-subtle`) at 24 hues, every 15 degrees. All 1,200 checks pass AA. Worst cases in light mode: text 14.9:1, muted text 5.15:1, accent text 4.83:1, white on `--accent` 5.57:1, input border 4.0:1. In dark mode: muted text 6.9:1, input border 3.4:1.
- **If you change any L or C value**, update `TOKENS` in `palette-check.mjs` and run it again (`node <skill-dir>/scripts/palette-check.mjs --summary`). High chroma at hues 180-210 (cyan) and 90-110 (yellow) falls out of the sRGB gamut and gets lighter when clipped: those hues fail first.
- **Matching an existing brand color**: convert it to OKLCH (browser devtools color picker), take its hue as `--brand-h`. If the exact brand color fails 4.5:1 with white, keep it for large text, illustrations and decoration, and use the darker `--brand-600`/`--brand-700` for buttons and links.
- **Yellow and lime brands**: the starter `--accent` (L 0.47) passes with white text at every hue, but it turns yellow into olive. If you keep the exact, bright brand yellow or lime as the button background, white text cannot reach 4.5:1 on it: use dark text instead (`--on-accent: var(--gray-900)`) and recheck.
- **Neutral tint**: chroma 0.003-0.016. Above ~0.02 grays start to look colored.
- **Semantic colors** stay fixed whatever the brand (green 150, amber 65 in light / 75 in dark, red 27 in light / 25 in dark), except when the brand hue is itself red or green: then shift `--danger` or `--success` by 15-20 degrees so they remain distinguishable from the brand, and always pair them with an icon or text.

## 3. Type scale

| Token | 320px | 1280px | Typical use |
|---|---|---|---|
| `--step--1` | 13.3px | 14.4px | Captions, helper text, table metadata (never body text) |
| `--step-0` | 16px | 18px | Body |
| `--step-1` | 19.2px | 22.5px | Lead paragraph, h4, card title |
| `--step-2` | 23px | 28.1px | h3 |
| `--step-3` | 27.6px | 35.2px | h2 in apps |
| `--step-4` | 33.2px | 43.9px | h2 on marketing pages, h1 in apps |
| `--step-5` | 39.8px | 54.9px | Hero h1 |

- For dense dashboards, cap headings at `--step-3` and use 14-15px for table text (still at least 4.5:1).
- Since all steps use `rem`, the scale respects the user's browser font size. Never set `html { font-size: 62.5% }`.
- A larger hero (64-96px) should be a one-off `clamp()` on that element, not a new token everyone reuses.

## 4. Spacing, radius, shadow, z-index

**Spacing rhythm**
- Inside a component (icon to label, label to input): `--space-1` to `--space-3`.
- Between components in a group (form fields, list items): `--space-4` to `--space-5`.
- Between groups or cards: `--space-6` to `--space-7`.
- Between page sections: `--section-gap` (64-128px).
- Card padding: `--space-5` on desktop, `--space-4` on mobile. Buttons: height 40-48px, horizontal padding `--space-4` to `--space-5`.

**Radius**: choose one base radius - 4px (technical, sharp), 8px (neutral), 12-16px (friendly) - and derive the rest. Inputs and buttons share a radius. Nested element: `inner = outer - padding` (12px card with 8px padding → 4px inner).

**Shadows**: use `--shadow-1` for resting cards, `--shadow-2` for hover or dropdowns, `--shadow-3` for modals. In dark mode, shadows barely show: express elevation with `--surface` → `--surface-2` instead.

**z-index**: only use the layer tokens. If you need `z-index: 9999`, the stacking context is wrong; fix the structure (`isolation: isolate` on the component root).

## 5. Dark mode

- Do not invert. Lower chroma on accents (0.17 → 0.14) and raise their lightness (0.47 → 0.74).
- Body text around L 0.92-0.95, not pure white, to reduce halation.
- Images: a slight `filter: brightness(0.9)` on large decorative photos is fine; never on logos or charts.
- Test both themes with `scripts/contrast.mjs` (or `palette-check.mjs` for the starter tokens).
- The OS preference applies by default. A manual choice is saved and applied **before first paint**, with a small inline script at the top of `<head>`, before any stylesheet (a script loaded later causes a flash of the wrong theme):

```html
<script>
  try {
    const t = localStorage.getItem("theme");          // "light" | "dark" | null (follow the OS)
    if (t === "light" || t === "dark") document.documentElement.dataset.theme = t;
  } catch {}
</script>
```

```js
// Toggle: three states are clearer than two when the OS can switch on its own.
function setTheme(t) {                               // "light" | "dark" | "system"
  if (t === "system") { localStorage.removeItem("theme"); delete document.documentElement.dataset.theme; }
  else { localStorage.setItem("theme", t); document.documentElement.dataset.theme = t; }
}
```

  Server-rendered frameworks: read a cookie instead of `localStorage` so the server can send the right `data-theme` directly (and avoid a hydration mismatch).

## 6. Tailwind mapping

If the project already uses Tailwind, don't add a parallel CSS system. The base rules of section 1 are already in `@layer base`, so Tailwind utilities override them; keep any rule you add to `tokens.css` in a layer too. Keep the semantic variables (section 1) in plain CSS, and map them into the theme with `@theme inline`, so utilities read the variable at runtime and dark mode keeps working:

```css
/* Tailwind v4 - app.css */
@import "tailwindcss";
@import "./tokens.css";          /* :root variables with light-dark() */

@theme inline {
  --color-bg: var(--bg);
  --color-surface: var(--surface);
  --color-text: var(--text);
  --color-muted: var(--text-muted);
  --color-accent: var(--accent);
  --color-accent-hover: var(--accent-hover);
  --color-on-accent: var(--on-accent);
  --color-danger: var(--danger);
}

/* Tokens that don't change with the theme: literal values in a regular @theme block.
   Remove them from tokens.css so they are defined once. */
@theme {
  --font-display: "Your Display", ui-serif, Georgia, serif;
  --radius-md: 8px;
  --ease-out: cubic-bezier(0.22, 1, 0.36, 1);
}
```

Why `inline`: without it, utilities read `--color-bg`, which is resolved once on `:root`. An override on a nested element (a section that redefines `--accent` or `--bg`) would then not reach the utilities. With `inline`, utilities use `var(--bg)` directly, so overrides cascade normally. Never map a variable to itself (`--font-display: var(--font-display)` inside `@theme`): that is a cycle and the value becomes invalid.

For Tailwind v3, put the same values in `theme.extend` in `tailwind.config.js`, pointing to CSS variables (`colors: { accent: "var(--accent)" }`) so dark mode keeps working. Avoid arbitrary values (`p-[13px]`, `text-[#5b21b6]`): they are exactly the off-scale values this skill forbids.
