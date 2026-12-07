# Changelog

## 2.0.0

Full rewrite.

- `SKILL.md` restructured into 3 modes (Build, Improve, Audit) and 7 numbered steps. No more duplicated numbering or sections added after the conclusion.
- Concrete values everywhere: 4px spacing scale, fluid type scale, line length, WCAG 2.2 contrast ratios, target sizes, a response-time table, motion durations and easings.
- New "Distinctive, not generic" section listing the patterns of default AI-generated UI.
- New 4-line design brief step so every build starts from a deliberate direction.
- Progressive disclosure: details moved to `references/` (tokens, motion, components, aesthetics, review), loaded only when needed.
- `scripts/contrast.mjs`: dependency-free WCAG contrast checker (hex, rgb, hsl, oklch, alpha, batch mode with per-pair errors).
- Starter palette in OKLCH driven by one hue variable, with `light-dark()` roles. `scripts/palette-check.mjs` proves 25 pairs per theme pass AA at 24 hues.
- Tailwind v4 mapping with `@theme inline`, and an anti-flash theme script.
- `references/native.md`: SwiftUI, Compose, React Native and Flutter equivalents.
- Spring easing with a working fallback (`@supports`), reduced-motion handling that keeps essential indicators, WCAG 1.4.13 tooltips, toasts with actions that don't time out under the user.
- Motion recipes for every pattern from the reference videos, with correct reduced-motion handling (motion as an enhancement, not a global kill switch only).
- Fixed: the old example animated `box-shadow` while recommending transform/opacity only.
- Evals: 7 behavior tests with fixtures (including an honest handoff without a browser) and 24 trigger tests with near-miss negatives.
- Single source folder plus `install.mjs` (never overwrites without `--force`) instead of four hand-maintained copies.
- Description rewritten for triggering: no reference to videos the agent never saw.

## 1.1

- Added visual design rules (palette, coherence, whitespace, typography, responsive) and Jakob's law.

## 1.0

- First version distilled from the reference videos.
