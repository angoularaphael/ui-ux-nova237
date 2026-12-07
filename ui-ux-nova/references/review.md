# Audit mode

Goal: a prioritized list of real problems, each with evidence and a concrete fix. Not a list of tastes.

## Rules
- Read the code and, if tools allow, look at the rendered result at 375px and 1280px. Say which one you did.
- Every finding has a location (file:line, component, or screen + element), evidence (a measured value, a reproduction step, a code excerpt) and a fix.
- Measure instead of estimating: contrast with `scripts/contrast.mjs`, target sizes from the CSS or devtools, timings from the code.
- Group duplicates: "12 icon buttons without an accessible name" is one finding with a list, not 12 findings.
- Separate defects (breaks a rule in this skill or WCAG) from suggestions (a matter of direction). Label suggestions as such.
- Don't edit files in audit mode unless the user asks. If they then ask for fixes, go in severity order.

## Pass order

Go through the interface in this order, so blockers surface first:

1. **Task**: can the user tell what this screen is for and what the primary action is within 5 seconds? Is there one primary action per view?
2. **Accessibility blockers**: keyboard access, focus visibility, names on controls, form labels, dialog behavior, contrast of text and essential UI.
3. **States**: loading, error, empty, success, disabled, long content, slow network. Look for fake success and lost input.
4. **Responsive**: 320/375, 768, 1280 widths; overflow, tap targets, text size, navigation on mobile, 200% zoom.
5. **Visual system**: off-scale spacing and sizes, number of font sizes and families, color roles, radius and shadow consistency, alignment to a grid.
6. **Motion**: purpose, durations, easing, reduced motion, nothing blocking input.
7. **Performance**: LCP image, layout shift (images without dimensions, late fonts, injected banners), heavy animations, unused libraries.
8. **Content**: button labels, error messages, jargon, consistency of terms, placeholder or fake content.
9. **Distinctiveness**: patterns from the generic list in SKILL.md section 7. Treat these as suggestions unless the brief requires a distinct identity.

## Severity

| Level | Meaning | Examples |
|---|---|---|
| **P0 - Blocker** | A user can't complete the task, loses data, or is misled | Form unusable by keyboard; success shown before saving; input cleared on error; body text at 2.5:1 |
| **P1 - Major** | Significant friction or a WCAG AA failure on a secondary path | Missing focus styles; no loading state on submit (double submits possible); tap targets of 28px on mobile; modal without Escape |
| **P2 - Minor** | Inconsistency or polish with a real but small cost | Off-scale spacing; three different button radii; layout shift from fonts; vague error text |
| **P3 - Suggestion** | Direction or nice-to-have | Stronger type pairing; a signature move; refined motion |

## Report template

```markdown
## UI audit - <screen or scope>

**Scope**: <files / routes reviewed> - **Method**: code review [+ rendered at 375/1280] [+ keyboard pass] [+ contrast script]
**Summary**: <2-3 sentences: overall quality, the biggest risk, the fastest win>

### Findings

| # | Sev | Where | Problem (evidence) | Fix |
|---|---|---|---|---|
| 1 | P0 | `CheckoutForm.tsx:84` | "Order confirmed" shown before the API resolves (`setSuccess(true)` before `await`) | Set success after the awaited call; show pending state on the button |
| 2 | P1 | `Header.tsx:22` - menu button | Icon-only button, no accessible name | `aria-label="Open menu"`, `aria-expanded` |
| 3 | P1 | `.text-muted` in `globals.css:40` | `#9ca3af` on `#ffffff` = 2.53:1 | Use `--gray-600` (5.99:1 on white) |

### Quick wins (under 30 minutes)
1. ...
2. ...
3. ...

### Not checked
<what you could not verify and why - e.g. "no browser available: motion and real rendering not observed">
```

## Scoring (only if the user asks for a score)

Score each area from 0 to 10, then give the overall score as the weighted mean, rounded to the nearest 0.5:

| Area | Weight |
|---|---|
| Task clarity and hierarchy | 20% |
| Accessibility | 20% |
| States and feedback | 15% |
| Responsive | 15% |
| Visual consistency | 15% |
| Motion and performance | 10% |
| Content and microcopy | 5% |

Any open P0 caps the overall score at 5. Explain each area's score in one line.
