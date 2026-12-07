---
name: ui-ux-nova
description: Builds, polishes and audits web interfaces (and native mobile apps) with concrete design tokens, complete interaction states, purposeful motion and WCAG 2.2 AA accessibility, while avoiding the generic AI-generated look. Use whenever a task touches what users see or interact with - creating or redesigning a page, landing page, dashboard, form, component or design system; making a UI look more professional, modern or less generic; adding animations or micro-interactions; reviewing or auditing UX, accessibility or responsiveness - even if the user never says "design". Not for backend, data pipelines or non-visual logic.
---

# UI/UX Nova

Ship interfaces that are clear, distinctive, accessible and honest. Every rule here comes with a number or a test. Use them instead of falling back on defaults.

## 0. Pick the mode

| Request | Mode | Steps |
|---|---|---|
| New page, component, site or design system | **Build** | 1 to 7 |
| "Improve / polish / modernize / make it look better" | **Improve** | 1, then 3 to 7. Keep the existing identity unless told otherwise. |
| "Review / audit / what's wrong with this UI" | **Audit** | 1, then follow `references/review.md`. Do not edit files unless asked. |

## 1. Read the ground truth first

Before writing anything, find out: the framework and styling method (CSS Modules, Tailwind, styled-components, plain CSS...), the existing tokens (CSS variables, theme file, Tailwind config), the component library, the fonts already loaded, the breakpoints, the icon set, and how forms and data fetching work.

- **The project's design system beats this skill's defaults.** Use its tokens. Add tokens only to fill gaps, in the same file and naming style.
- Do not add a UI kit, animation library or CSS framework unless asked or already installed. Modern CSS plus the Web Animations API covers everything in this skill.
- Preserve behavior: routes, data flow, analytics calls, `data-testid` attributes, existing translations.
- Native app (SwiftUI, Compose, React Native, Flutter)? Read `references/native.md` first: same principles, platform mechanics.

**Scripts** live in this skill's folder (the base directory given when the skill was loaded), not in the project. Call them with their full path: `node <skill-dir>/scripts/contrast.mjs ...`.

## 2. Write a 4-line design brief (Build mode)

State it in your reply before coding. Keep it short:

1. **Job**: who uses it, and the single primary action.
2. **Direction**: pick one from `references/aesthetics.md` (editorial, technical, warm, bold, quiet luxury, playful, Swiss) or name your own.
3. **Signature**: one memorable trait - a type pairing, a color, a layout move or a motion detail. One, not five.
4. **Tokens**: font pairing, brand hue, base radius, density (comfortable or compact).

If the project already has a brand, the brief is "follow the existing brand" plus the job. Only ask the user to validate it when the request is genuinely ambiguous.

## 3. Foundations - the numbers

Complete starter tokens (CSS custom properties, fluid type scale, OKLCH palette, dark mode): `references/tokens.md`.

**Spacing** - 4px base: `4 8 12 16 24 32 48 64 96 128`. No off-scale values. Space inside a group is smaller than space between groups (roughly x2).

**Typography**
- Body at least 16px (17-18px for long reading). Line-height 1.5-1.65 for body, 1.1-1.25 for headings. Line length 45-75ch, about 65ch ideally.
- Modular scale: 1.2 for dense apps, 1.25 by default, 1.333 for marketing pages. 5 to 7 sizes in total; fluid headings with `clamp()`.
- At most 2 families (+1 monospace for code or data), 2-3 weights. Large display text: `letter-spacing: -0.01em` to `-0.03em`. Small uppercase labels: `+0.04em` to `+0.08em`.
- `font-variant-numeric: tabular-nums` for numbers in tables, prices and counters. `text-wrap: balance` on headings, `text-wrap: pretty` on paragraphs.

**Color**
- One brand hue, neutrals tinted toward that hue, and semantic colors (success, warning, danger, info). Roughly 60% surfaces, 30% secondary, 10% accent. Build ramps in OKLCH.
- WCAG 2.2 AA contrast: body text **4.5:1**; large text (24px+, or 18.66px+ bold) **3:1**; input borders, icons, focus rings and chart marks **3:1**. Aim for 7:1 on body text.
- Check every new pair with `node <skill-dir>/scripts/contrast.mjs <fg> <bg> [text|large|ui]` (hex, rgb(), hsl(), bare shadcn `H S% L%`, oklch(), white, black). Never eyeball contrast.
- Never carry meaning with color alone: add text, an icon or a shape.
- Dark mode: no pure `#000` or `#fff`. Surfaces around OKLCH L 0.17-0.25, elevation shown by lighter surfaces, less saturated accents, contrast rechecked.

**Shape and depth** - Radius scale `4 8 12 16 9999`, with one base radius per product. Nested radius = outer radius minus padding. Pick one elevation system (shadow, border or tone) and stick to it.

**Layout**
- Mobile first. Breakpoints follow the content; common values are 640 / 768 / 1024 / 1280. Use container queries for components that appear at different widths.
- Content max width around 1200-1280px. Limit text columns in `ch`, not px.
- Reserve space for media (`aspect-ratio` or `width`/`height`) to keep CLS under 0.1.

**Targets** - At least **44x44 CSS px** on touch (WCAG 2.2 AA's floor is 24x24; 44 is the target). Keep at least 8px between adjacent targets. Put destructive actions away from the primary action.

## 4. States and feedback - where most UIs fail

Every interactive element ships with: default, hover (pointer devices only, `@media (hover: hover)`), `:focus-visible`, active/pressed, disabled. Where relevant, also: loading, error, success, empty, selected. Per-component rules: `references/components.md`.

**Response time.** Doherty threshold: the interface responds visibly within **400ms** of any input, to keep the user engaged and productive. Nielsen's limits set what to show:

| Expected wait | What to show |
|---|---|
| under 100ms | Nothing extra: the state changes directly. |
| 100ms - 1s | A pressed/pending state on the control itself. Show a spinner only after a ~300ms delay, so fast responses do not flicker. |
| 1 - 10s | A skeleton (for content) or a labeled spinner (for actions). The layout must not jump. |
| over 10s | Determinate progress plus a cancel option. Ideally run it in the background and notify when done. |

**Honesty rules (hard)**
- Never show success before the server confirms it. Optimistic UI only for reversible, low-risk actions, with a visible rollback on failure.
- Never fake progress, data, testimonials, user counts, ratings or client logos. Placeholder content must look like placeholder content.
- Block duplicate submissions while a request is pending (ignore repeat clicks, keep the button width, don't use `disabled`, which drops focus), and announce the result in a `role="status"` region.
- An error message says what happened and how to fix it, right next to its cause. User input is never lost.
- Reversible destructive action: offer **Undo** rather than a confirmation dialog. Irreversible: confirm, naming the object and the consequence ("Delete 3 invoices? This cannot be undone.").

## 5. Motion - only when it explains something

Motion must answer one of these questions: where did this come from, what changed, what belongs together, did my action work? If it answers none, remove it. Recipes (success confirmation, emphasis, fade and blur, elastic, mask reveal, staged entrance, backdrop, dialogs, height, view transitions): `references/motion.md`.

| Movement | Duration | Easing |
|---|---|---|
| Press, toggle, checkbox | 100-150ms | `--ease-out` |
| Hover, tooltip, focus | 120-200ms | `--ease-out` |
| Dropdown, popover, menu | 150-220ms | `--ease-out` |
| Modal, drawer, bottom sheet | 250-350ms in, 180-220ms out | `--ease-out` in, `--ease-in` out |
| Page or view transition | 250-400ms | `--ease-in-out` |

- Exits run 20-30% faster than entrances.
- Animate `transform` and `opacity`. Avoid animating `width`, `height`, `top`, `left`, `box-shadow`, or `filter` on large areas.
- Keep distances small: translate 4-16px, scale from 0.95-0.98 (never from 0). Set `transform-origin` toward the trigger.
- Stagger 30-50ms per item, with the total capped around 300ms (stop staggering after 6-8 items).
- Springs (`--ease-spring`, about 5% overshoot) only for direct manipulation, toggles and selection. Never on text, errors or layout.
- Animation never blocks input or delays content. No infinite motion, except loading indicators.
- **Reduced motion**: put spatial motion inside `@media (prefers-reduced-motion: no-preference)`. With `reduce`, keep only opacity fades of 150ms or less: no translate, scale, parallax or autoplay.

## 6. Usability laws, applied

- **Fitts**: large primary actions, close to the content they act on. On mobile, put frequent actions in the thumb zone (bottom of the screen).
- **Hick**: one primary button per view or section; 5-7 top-level navigation items at most; progressive disclosure for advanced options; sensible defaults that don't hide costs or consequences.
- **Jakob**: follow conventions (logo top left links home, search at the top, underlined links in body text, native form controls). Innovate only with a reason and a clear affordance.
- **Frequency of use**: the most frequent actions are one click away; rare actions live in an overflow menu, still discoverable.
- **Microcopy**: buttons are verb + object ("Save changes", not "OK" or "Submit"). Sentence case. One word per concept across the whole product. No lorem ipsum in delivered work.

## 7. Distinctive, not generic

Each of these signals a default AI-generated interface. Avoid them unless the brief explicitly calls for one:

- Indigo/purple-to-pink gradients, gradient-text headlines, glowing blobs.
- Inter, Roboto or the system stack chosen by default rather than by decision.
- The stock hero: centered headline, subtitle, two buttons, gradient background, then three identical icon cards.
- Emojis used as icons; mixed icon families; sparkle icons to mean "AI".
- Glassmorphism everywhere; every box rounded with a soft shadow.
- Uniform spacing with no rhythm, everything centered, every section the same height.
- Invented social proof ("Trusted by 10,000+ teams") and empty slogans ("Unlock the power of...").
- Dark mode as pure black with neon accents.

One strong idea, executed precisely, beats a pile of effects.

## Accessibility baseline (WCAG 2.2 AA)

- Semantic HTML first: `<button>` for actions, `<a href>` for navigation, real `<label>`s, landmarks (`header`, `nav`, `main`, `footer`), one `h1`, no skipped heading levels.
- `:focus-visible` ring at least 2px with 3:1 contrast, never removed without a replacement. A focused element is never hidden behind a sticky header (`scroll-padding-top`).
- Everything works with the keyboard in a logical order, with no traps. Content shown on hover also appears on focus and tap, and Escape dismisses it.
- Dialogs: native `<dialog>` with `showModal()` (inert background, Escape built in); initial focus inside; focus returns to the trigger on close.
- Forms: visible labels (a placeholder is not a label), `aria-describedby` for hints and errors, `aria-invalid`, correct `autocomplete`, `type` and `inputmode`.
- Async status in live regions: `role="status"` (polite); `role="alert"` only for urgent errors.
- Images: meaningful `alt`, or `alt=""` if decorative. Icon-only buttons have an accessible name.
- Usable at 200% zoom and at 320px width without horizontal scrolling. `lang` set on `<html>`. Nothing flashes more than 3 times per second.

## Verify before handoff

Run what your tools allow, and say what you could not run.

1. **Widths**: 375, 768, 1280 (plus 1440+ for marketing pages). No overflow, clipped text, overlaps or tiny targets.
2. **Keyboard**: Tab through the whole flow. Focus is visible and logical, and Escape closes overlays.
3. **Contrast**: `<skill-dir>/scripts/contrast.mjs` on every text/background pair and UI element you introduced. Batch mode: `--file pairs.json` with `[{"name": "muted on card", "fg": "#5f6672", "bg": "#f6f7f9", "use": "text"}]`; exit code 1 if any pair fails. If you edited the starter tokens, also run `palette-check.mjs`.
4. **States**: trigger loading, error, empty and success; text 1.5x longer (German, long names); a missing image; a slow network.
5. **Preferences**: reduced motion, and dark mode if supported.
6. **Console**: no new errors or warnings.

## Handoff report

Keep it short:
- What changed, visually and behaviorally (plus the brief in Build mode).
- Files touched.
- Checks run and their results; checks not run, and why.
- Trade-offs and open issues (for example: "brand orange on white is 3.1:1, so it is only used for large text").

## Reference files (load when needed)

| File | Read it when |
|---|---|
| `references/tokens.md` | Setting up or extending tokens: spacing, fluid type, OKLCH palette, radius, shadows, z-index, dark mode. |
| `references/motion.md` | Adding any animation or transition. Easing values, a spring curve, ten tested recipes, reduced-motion patterns. |
| `references/components.md` | Building buttons, forms, dialogs, menus, toasts, tabs, tables, empty and loading states. |
| `references/aesthetics.md` | Choosing a direction: seven directions with font pairings, palettes and signature moves; font loading. |
| `references/review.md` | Audit mode: pass order, severity scale, report template. |
| `references/native.md` | SwiftUI, Compose, React Native or Flutter: targets, text scaling, reduced motion, semantics, platform conventions. |
| `scripts/contrast.mjs` | Checking WCAG contrast (single pair or batch JSON). No dependencies, Node 18+. |
| `scripts/palette-check.mjs` | Proving the starter palette still passes AA on every hue after you change its values. |
