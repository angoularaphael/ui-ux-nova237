#!/usr/bin/env node
// WCAG 2.2 contrast checker. No dependencies. Node 18+.
//
// Usage:
//   node contrast.mjs "#1f2937" "#ffffff"            one pair (foreground, background)
//   node contrast.mjs "oklch(0.55 0.2 255)" white     hex, rgb(), hsl(), bare "H S% L%", oklch(), white, black
//   node contrast.mjs --file pairs.json               batch; exits 1 if any pair fails
//
// pairs.json: [{ "name": "body text", "fg": "#111", "bg": "#fff", "use": "text" }, ...]
//   use = "text" (4.5:1) | "large" (3:1, >=24px or >=18.66px bold) | "ui" (3:1, borders, icons, focus rings)
//
// A foreground with alpha (#rrggbbaa, rgb(... / a), oklch(... / a)) is blended over the background.

import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const THRESHOLDS = { text: 4.5, large: 3, ui: 3 };
const AAA = { text: 7, large: 4.5, ui: null };

function clamp01(v) {
  return Math.min(1, Math.max(0, v));
}

function parseAlpha(a) {
  if (a === undefined) return 1;
  a = a.trim();
  return a.endsWith("%") ? parseFloat(a) / 100 : parseFloat(a);
}

// Returns { r, g, b, a } with r, g, b in 0..1 (gamma-encoded sRGB).
function parseColor(input) {
  const s = String(input).trim().toLowerCase();
  if (s === "white") return { r: 1, g: 1, b: 1, a: 1 };
  if (s === "black") return { r: 0, g: 0, b: 0, a: 1 };

  if (s.startsWith("#")) {
    let h = s.slice(1);
    if (h.length === 3 || h.length === 4) h = [...h].map((c) => c + c).join("");
    if (!/^[0-9a-f]{6}([0-9a-f]{2})?$/.test(h)) throw new Error(`Invalid hex color: ${input}`);
    const n = (i) => parseInt(h.slice(i, i + 2), 16) / 255;
    return { r: n(0), g: n(2), b: n(4), a: h.length === 8 ? n(6) : 1 };
  }

  // Bare "H S% L%" (shadcn/ui variables) is read as hsl().
  if (/^-?[\d.]+(deg|turn)?\s+[\d.]+%\s+[\d.]+%$/.test(s)) return parseColor(`hsl(${s})`);

  let m = s.match(/^rgba?\(\s*([\d.]+%?)[\s,]+([\d.]+%?)[\s,]+([\d.]+%?)\s*(?:[,/]\s*([\d.]+%?))?\s*\)$/);
  if (m) {
    const ch = (v) => (v.endsWith("%") ? parseFloat(v) / 100 : parseFloat(v) / 255);
    return { r: ch(m[1]), g: ch(m[2]), b: ch(m[3]), a: parseAlpha(m[4]) };
  }

  m = s.match(/^oklch\(\s*([\d.]+%?)\s+([\d.]+%?)\s+([\d.]+)(?:deg)?\s*(?:\/\s*([\d.]+%?))?\s*\)$/);
  if (m) {
    const L = m[1].endsWith("%") ? parseFloat(m[1]) / 100 : parseFloat(m[1]);
    const C = m[2].endsWith("%") ? (parseFloat(m[2]) / 100) * 0.4 : parseFloat(m[2]);
    const H = (parseFloat(m[3]) * Math.PI) / 180;
    const [r, g, b] = oklabToSrgb(L, C * Math.cos(H), C * Math.sin(H));
    return { r, g, b, a: parseAlpha(m[4]) };
  }

  m = s.match(/^hsla?\(\s*(-?[\d.]+(?:deg|turn)?)[\s,]+([\d.]+)%[\s,]+([\d.]+)%\s*(?:[,/]\s*([\d.]+%?))?\s*\)$/);
  if (m) {
    const hue = m[1].endsWith("turn") ? parseFloat(m[1]) * 360 : parseFloat(m[1]);
    const [r, g, b] = hslToRgb(hue, parseFloat(m[2]) / 100, parseFloat(m[3]) / 100);
    return { r, g, b, a: parseAlpha(m[4]) };
  }

  throw new Error(`Unsupported color: ${input} (use hex, rgb(), hsl(), oklch(), white or black)`);
}

function hslToRgb(h, s, l) {
  h = ((h % 360) + 360) % 360;
  const k = (n) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1));
  return [f(0), f(8), f(4)];
}

// OKLab -> gamma-encoded sRGB (Ottosson), clipped to gamut.
function oklabToSrgb(L, a, b) {
  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.291485548 * b;
  const l = l_ ** 3, m = m_ ** 3, s = s_ ** 3;
  const lin = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
  return lin.map((c) => {
    c = clamp01(c);
    return c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055;
  });
}

function blend(fg, bg) {
  const a = fg.a;
  return { r: fg.r * a + bg.r * (1 - a), g: fg.g * a + bg.g * (1 - a), b: fg.b * a + bg.b * (1 - a), a: 1 };
}

function luminance({ r, g, b }) {
  const lin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

export function contrast(fgInput, bgInput) {
  const bg = parseColor(bgInput);
  if (bg.a < 1) throw new Error(`Background must be opaque: ${bgInput}`);
  const fg = blend(parseColor(fgInput), bg);
  const [hi, lo] = [luminance(fg), luminance(bg)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

function hex({ r, g, b }) {
  return "#" + [r, g, b].map((c) => Math.round(c * 255).toString(16).padStart(2, "0")).join("");
}

function report(name, fgIn, bgIn, use) {
  const ratio = contrast(fgIn, bgIn);
  const r = Math.floor(ratio * 100) / 100; // never round up into a pass
  const need = THRESHOLDS[use];
  if (need === undefined) throw new Error(`Unknown use "${use}" (text | large | ui)`);
  const pass = r >= need;
  const aaa = AAA[use] ? (r >= AAA[use] ? " AAA" : "") : "";
  const label = name ? `${name}: ` : "";
  const fgHex = hex(blend(parseColor(fgIn), parseColor(bgIn)));
  console.log(
    `${pass ? "PASS" : "FAIL"}  ${label}${r.toFixed(2)}:1  (${use}, needs ${need}:1)${aaa}  fg ${fgIn} [${fgHex}] on bg ${bgIn}`
  );
  return pass;
}

function main(argv) {
  if (argv.length === 0 || argv.includes("-h") || argv.includes("--help")) {
    console.log(readFileSync(new URL(import.meta.url)).toString().split("\n").slice(1, 13).map((l) => l.replace(/^\/\/ ?/, "")).join("\n"));
    return 0;
  }
  if (argv[0] === "--file") {
    if (!argv[1]) throw new Error("--file needs a path to a JSON file.");
    let pairs;
    try {
      pairs = JSON.parse(readFileSync(argv[1], "utf8"));
    } catch (e) {
      throw new Error(`Cannot read ${argv[1]}: ${e.message}`);
    }
    if (!Array.isArray(pairs)) throw new Error('The JSON file must be an array: [{ "fg": "...", "bg": "...", "use": "text" }]');
    let failed = 0;
    for (const p of pairs) {
      try {
        if (!report(p.name, p.fg, p.bg, p.use || "text")) failed++;
      } catch (e) {
        console.log(`ERROR ${p.name ? p.name + ": " : ""}${e.message}`);
        failed++;
      }
    }
    console.log(`\n${pairs.length - failed}/${pairs.length} pairs pass.`);
    return failed ? 1 : 0;
  }
  if (argv.length < 2) {
    console.error("Need a foreground and a background color.");
    return 2;
  }
  const use = argv[2] || "text";
  if (!THRESHOLDS[use]) {
    console.error(`Unknown use "${use}" (text | large | ui)`);
    return 2;
  }
  const ratio = Math.floor(contrast(argv[0], argv[1]) * 100) / 100;
  console.log(`${ratio.toFixed(2)}:1`);
  for (const u of ["text", "large", "ui"]) {
    console.log(`  ${u.padEnd(6)} ${ratio >= THRESHOLDS[u] ? "PASS" : "FAIL"} (AA ${THRESHOLDS[u]}:1)${AAA[u] ? `  ${ratio >= AAA[u] ? "PASS" : "FAIL"} (AAA ${AAA[u]}:1)` : ""}`);
  }
  return ratio >= THRESHOLDS[use] ? 0 : 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    process.exitCode = main(process.argv.slice(2));
  } catch (e) {
    console.error(e.message);
    process.exitCode = 2;
  }
}
