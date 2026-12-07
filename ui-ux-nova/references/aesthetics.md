# Aesthetic directions

A direction is a set of coherent decisions: type, color, shape, density, imagery, motion. Choose one per product and apply it everywhere. Mixing two directions is the main source of "it looks off".

## Contents
1. Choosing a direction
2. Seven directions
3. Font pairing rules and loading
4. Icons and imagery
5. Signature moves

## 1. Choosing a direction

Answer three questions from the brief:
- **Who** is the audience, and what do they expect from this category? (Banks need trust; a festival needs energy; a dev tool needs precision.)
- **What feeling** should remain after 5 seconds? Pick two adjectives, such as "precise and calm" or "warm and lively".
- **What's the one thing** a competitor's site doesn't have? That becomes the signature.

Then pick the closest direction below and adjust. If the brand already defines fonts and colors, the direction only covers layout, density and motion.

## 2. Seven directions

All fonts below are free on Google Fonts. Replace them if the brand owns its own.

### Editorial
- **For**: media, blogs, cultural institutions, long reads, premium content.
- **Type**: serif display (Fraunces, Newsreader, Instrument Serif) + humanist or grotesque sans for UI (Source Sans 3, Instrument Sans). Large headings (step 5 and above), body 18px, measure 60-68ch.
- **Color**: near-white paper (warm neutral, hue 60-80, very low chroma), ink text, one deep accent (oxblood, forest green, ink blue).
- **Layout**: asymmetric columns, generous margins, drop caps or pull quotes, captions in small caps.
- **Motion**: almost none; 300ms fades for images.
- **Avoid**: cards with shadows, rounded corners above 4px, gradients.

### Technical / precise
- **For**: developer tools, analytics, B2B SaaS, fintech dashboards.
- **Type**: IBM Plex Sans + IBM Plex Mono, or Geist + Geist Mono. Scale 1.2, 14-15px for data, monospace for IDs, codes and figures.
- **Color**: cool neutrals (hue 240-260, chroma 0.005-0.01), one saturated accent used sparingly, semantic colors doing real work.
- **Shape**: 4-6px radius, 1px hairline borders instead of shadows, compact density (32-36px rows).
- **Layout**: strict grid, aligned numbers, keyboard shortcuts shown, sidebars.
- **Motion**: fast (100-150ms), no springs.
- **Avoid**: illustrations, big hero images, rounded "friendly" shapes.

### Warm / humane
- **For**: health, education, associations, local businesses, sports clubs, community services.
- **Type**: rounded or humanist sans (Figtree, Nunito Sans, Outfit) with an optional warm serif for headings (Literata, Fraunces in its "soft" setting).
- **Color**: warm neutrals (hue 50-80), an accent with personality (terracotta, sunflower, teal), soft tints for sections.
- **Shape**: 12-16px radius, comfortable density, generous padding.
- **Imagery**: real photos of real people and places, never stock. Hand-drawn or simple flat illustrations in one style.
- **Motion**: gentle springs on toggles and selection, soft fades.
- **Avoid**: cold grays, dense tables on public pages, tech jargon.

### Bold / graphic
- **For**: sports, events, music, fashion, youth brands, campaigns.
- **Type**: condensed or heavy display (Anton, Archivo in its condensed widths, Bebas Neue, Big Shoulders Display) in uppercase at very large sizes (80-160px on desktop), with a neutral sans for body (Archivo, Inter Tight, Barlow).
- **Color**: high contrast - black, white, one loud accent (signal red, electric yellow, acid green). Full-bleed color blocks.
- **Layout**: oversized type cropped by the edges, diagonal or overlapping elements, full-bleed photography with strong grading (duotone, high contrast).
- **Motion**: fast, decisive, mask reveals on headlines, marquee text (pausable and disabled with reduced motion).
- **Avoid**: thin weights, pastels, timid medium sizes.

### Quiet luxury
- **For**: hospitality, real estate, jewelry, architecture, high-end services.
- **Type**: refined serif (Cormorant Garamond, Playfair Display used sparingly, Bodoni Moda) + light geometric sans (Manrope, Jost) with wide tracking on small uppercase labels.
- **Color**: low chroma everywhere: bone, stone, charcoal, one muted metal (bronze, brass, sage).
- **Layout**: a lot of whitespace (section gaps of 128px+), few elements per screen, large photography, thin 1px rules.
- **Motion**: the slow end of the duration table (300-400ms), fades and image scale from 1.04 to 1. No springs.
- **Avoid**: badges, bright colors, dense information, discount banners.

### Playful product
- **For**: consumer apps, kids and family, games, creative tools.
- **Type**: characterful sans (Bricolage Grotesque, Space Grotesk used with intent, Gabarito) + DM Sans or Figtree for body.
- **Color**: two or three saturated colors with a clear role each, tinted backgrounds, dark text on bright colors.
- **Shape**: 16-24px radius, chunky borders (2px), sticker-like elements, offset solid shadows (`4px 4px 0 var(--text)`).
- **Motion**: springs, playful hover states, success celebrations (short, skippable, once).
- **Avoid**: confetti on every action, low contrast pastel text.

### Swiss / minimal
- **For**: portfolios, agencies, studios, product launches, design-literate audiences.
- **Type**: one grotesque family (Hanken Grotesk, Schibsted Grotesk, Inter Tight) in 2 weights, with strong size contrast between display and body.
- **Color**: black and white plus one accent, or a single color field.
- **Layout**: visible modular grid, flush-left text, asymmetry, numbers and labels as graphic elements.
- **Motion**: minimal, precise; layout transitions between states.
- **Avoid**: decoration that doesn't follow the grid, shadows, centered blocks.

## 3. Font pairing rules and loading

**Pairing**
- Contrast one axis, share another: a serif display with a sans body works when their x-heights and proportions are similar.
- If you're unsure, use one family (a superfamily like IBM Plex, or a variable font) in two weights. It's always coherent.
- Inter, Roboto and system fonts are fine when chosen on purpose (dense product UI, performance budget). They're a problem when they're the default because nobody decided.
- Overused display choices to use only with intent: Poppins, Montserrat, Space Grotesk, Playfair Display.

**Loading**
- At most 2 families and 4 files (variable fonts count as one file per style).
- Self-host or use the project's existing method. `font-display: swap`. Preload only the 1-2 files used above the fold:
  ```html
  <link rel="preload" href="/fonts/display.woff2" as="font" type="font/woff2" crossorigin>
  ```
- Subset to the languages needed (Latin, Latin Extended for French accents, etc.).
- Reduce layout shift on swap with a metrics-adjusted fallback:
  ```css
  @font-face {
    font-family: "Display Fallback";
    src: local("Georgia");
    size-adjust: 104%; ascent-override: 92%; descent-override: 24%;
  }
  :root { --font-display: "Display", "Display Fallback", serif; }
  ```
  (Tune the percentages with a fallback generator such as Fontaine or `next/font`, which does it automatically.)

## 4. Icons and imagery

- **One icon family** with one stroke width: Lucide, Phosphor, Heroicons, Tabler or Material Symbols. Size 16/20/24px aligned with the text; stroke 1.5-2px.
- Icons support labels; they rarely replace them. Only universal icons (search, close, menu, home) can stand alone, with an accessible name.
- **Photos**: real ones from the client whenever possible. Same grading, same aspect ratios per context. If you must use placeholders, make them obviously placeholders (neutral blocks with dimensions), not fake stock people.
- **Illustrations**: one style, one stroke weight, colors from the palette.
- **No emojis** as interface icons or bullet points.

## 5. Signature moves

Pick one and apply it consistently. Examples:
- An oversized, cropped headline that runs off the edge.
- A single accent color used only for the primary action and the current state.
- Section numbers (01, 02, 03) as a structural device.
- Monospace labels on a serif page.
- A distinctive image treatment (duotone, grain, a consistent shape mask).
- One custom micro-interaction (the save button's check draw, a distinctive toggle).
- A strong grid made visible (rules, column lines).
- Unusual but legible color for the background (a deep green page, a warm off-white).

A signature is recognizable on any screen of the product. If it only appears in the hero, it's decoration.
