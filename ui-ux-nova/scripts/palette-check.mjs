#!/usr/bin/env node
// Proves the claim in references/tokens.md: every semantic pair of the starter palette passes
// WCAG AA in light and dark mode, for any --brand-h. Keep TOKENS in sync with tokens.md.
//
//   node palette-check.mjs              checks hues 0..345 every 15 degrees; exits 1 on any failure
//   node palette-check.mjs 255          checks one hue and prints every ratio
//   node palette-check.mjs --summary    prints the minimum ratio of each pair across all hues

import { contrast } from "./contrast.mjs";

const TOKENS = (h) => ({
  light: {
    bg: `oklch(0.99 0.003 ${h})`,
    surface: `oklch(0.975 0.005 ${h})`,
    "surface-2": `oklch(0.95 0.007 ${h})`,
    text: `oklch(0.22 0.012 ${h})`,
    "text-muted": `oklch(0.50 0.016 ${h})`,
    "border-strong": `oklch(0.56 0.015 ${h})`,
    accent: `oklch(0.47 0.17 ${h})`,
    "accent-hover": `oklch(0.41 0.16 ${h})`,
    "accent-subtle": `oklch(0.95 0.03 ${h})`,
    "on-accent": "white",
    success: "oklch(0.50 0.13 150)",
    warning: "oklch(0.53 0.12 65)",
    danger: "oklch(0.52 0.19 27)",
  },
  dark: {
    bg: `oklch(0.17 0.010 ${h})`,
    surface: `oklch(0.21 0.012 ${h})`,
    "surface-2": `oklch(0.25 0.014 ${h})`,
    text: `oklch(0.95 0.005 ${h})`,
    "text-muted": `oklch(0.74 0.012 ${h})`,
    "border-strong": `oklch(0.56 0.014 ${h})`,
    accent: `oklch(0.74 0.14 ${h})`,
    "accent-hover": `oklch(0.80 0.12 ${h})`,
    "accent-subtle": `oklch(0.28 0.05 ${h})`,
    "on-accent": `oklch(0.17 0.010 ${h})`,
    success: "oklch(0.75 0.14 150)",
    warning: "oklch(0.80 0.13 75)",
    danger: "oklch(0.72 0.16 25)",
  },
});

const SURFACES = ["bg", "surface", "surface-2"];
const PAIRS = [
  ...SURFACES.flatMap((s) => [
    ["text", s, 4.5],
    ["text-muted", s, 4.5],
    ["accent", s, 4.5], // links and accent text
    ["border-strong", s, 3], // input borders
    ["success", s, 4.5],
    ["warning", s, 4.5],
    ["danger", s, 4.5],
  ]),
  ["on-accent", "accent", 4.5], // primary button label
  ["on-accent", "accent-hover", 4.5],
  ["accent", "accent-subtle", 4.5], // selected item, badge
  ["text", "accent-subtle", 4.5],
];

function check(h) {
  const t = TOKENS(h);
  const rows = [];
  for (const mode of ["light", "dark"]) {
    for (const [fg, bg, need] of PAIRS) {
      const ratio = contrast(t[mode][fg], t[mode][bg]);
      rows.push({ mode, pair: `${fg} on ${bg}`, ratio, need, pass: Math.floor(ratio * 100) / 100 >= need });
    }
  }
  return rows;
}

const arg = process.argv[2];
if (arg && arg !== "--summary" && !Number.isFinite(Number(arg))) {
  console.error("Usage: palette-check.mjs [hue 0-360 | --summary]");
  process.exitCode = 2;
} else if (arg && arg !== "--summary") {
  for (const r of check(Number(arg))) console.log(`${r.pass ? "PASS" : "FAIL"}  ${r.mode.padEnd(5)} ${r.pair.padEnd(30)} ${r.ratio.toFixed(2)}:1 (needs ${r.need})`);
} else {
  const hues = Array.from({ length: 24 }, (_, i) => i * 15);
  const min = new Map();
  let failures = 0;
  for (const h of hues) {
    for (const r of check(h)) {
      const key = `${r.mode.padEnd(5)} ${r.pair}`;
      if (!min.has(key) || r.ratio < min.get(key).ratio) min.set(key, { ...r, h });
      if (!r.pass) {
        failures++;
        if (arg !== "--summary") console.log(`FAIL  hue ${h}: ${r.mode} ${r.pair} ${r.ratio.toFixed(2)}:1 (needs ${r.need})`);
      }
    }
  }
  if (arg === "--summary") {
    for (const [key, r] of min) console.log(`${r.pass ? "PASS" : "FAIL"}  ${key.padEnd(36)} min ${r.ratio.toFixed(2)}:1 at hue ${r.h} (needs ${r.need})`);
  }
  console.log(`\n${hues.length} hues x ${PAIRS.length * 2} pairs: ${failures ? failures + " failures" : "all pass"}.`);
  process.exitCode = failures ? 1 : 0;
}
