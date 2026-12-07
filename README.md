# UI/UX Nova

An agent skill that makes coding agents (Claude Code, Codex, Antigravity, and any agent that reads `SKILL.md`) build, polish and audit web interfaces (with a mapping for native mobile) with real numbers instead of vague advice: design tokens, complete interaction states, purposeful motion, WCAG 2.2 AA accessibility, and rules against the generic "AI-generated" look.

## What's inside

```
ui-ux-nova/                  the skill (single source)
  SKILL.md                   workflow, numbers, rules - always loaded
  references/
    tokens.md                starter tokens: OKLCH palette (AA-tested on every hue), fluid type, spacing, dark mode
    motion.md                easings, spring curve, 10 recipes, reduced motion, performance
    components.md            state matrix, forms and validation timing, dialogs, menus, toasts, tables...
    aesthetics.md            7 design directions with font pairings, icons, imagery, signature moves
    review.md                audit protocol, P0-P3 severity, report template, scoring
    native.md                SwiftUI, Compose, React Native, Flutter: targets, text scaling, motion, semantics
  scripts/
    contrast.mjs             WCAG contrast checker (hex, rgb, hsl, oklch; single pair or batch)
    palette-check.mjs        proves the starter palette passes AA on 24 hues, light and dark
evals/
  evals.json                 7 behavior tests with checkable expectations
  trigger-evals.json         24 queries (should / should not trigger, including near misses)
  files/                     fixtures with deliberate defects
install.mjs                  copies the skill to the right folder for each agent
```

The agent always reads `SKILL.md` (about 170 lines). It opens the reference files only when the task needs them.

## Install

Requires Node 18+ for the installer and the contrast script.

```bash
# Into a project, for all three agents
node install.mjs /path/to/project

# Only one agent
node install.mjs /path/to/project --agent claude      # .claude/skills/ui-ux-nova
node install.mjs /path/to/project --agent codex       # .agents/skills/ui-ux-nova
node install.mjs /path/to/project --agent antigravity # .agent/skills/ui-ux-nova

# For every project on this machine (Claude Code only)
node install.mjs --user                               # ~/.claude/skills/ui-ux-nova

# Update an existing install (replaces the installed folder)
node install.mjs /path/to/project --force
```

Or copy the `ui-ux-nova/` folder by hand into one of those locations. Keep the folder name `ui-ux-nova`.

## Use

The skill triggers on its own for UI work: building or redesigning a page, polishing an interface, adding animations, auditing UX or accessibility. You can also ask for it explicitly: "use ui-ux-nova to audit this page".

Three modes:
- **Build**: writes a 4-line design brief (job, direction, signature, tokens), then builds with the token system.
- **Improve**: keeps the existing identity and design system, fixes states, spacing, hierarchy and motion.
- **Audit**: produces a prioritized P0-P3 report with evidence and fixes, without touching files.

Contrast checker, usable on its own:

```bash
node ui-ux-nova/scripts/contrast.mjs "#6b7280" white
node ui-ux-nova/scripts/contrast.mjs "oklch(0.50 0.17 255)" "oklch(0.99 0.003 255)"
node ui-ux-nova/scripts/contrast.mjs --file pairs.json   # exits 1 if a pair fails
node ui-ux-nova/scripts/palette-check.mjs --summary      # worst ratio of each token pair across all hues
```

## Evaluate

`evals/evals.json` follows the skill-creator format: run each prompt with and without the skill and grade the outputs against the expectations. `evals/trigger-evals.json` checks that the description triggers on UI tasks and stays quiet on backend tasks. The fixtures in `evals/files/` contain deliberate defects (fake success, placeholder-only labels, low contrast, gradient button); don't fix them.

## Principles covered

Success confirmation, emphasis, fade and blur, elastic motion, mask reveal, staged entrance, backdrop blur, frequency of use, Fitts's law, Hick's law, Doherty threshold, Jakob's law, form feedback, restrained palette, visual coherence, whitespace and grid, typographic hierarchy, responsive layout - each turned into concrete values, code and checks.
