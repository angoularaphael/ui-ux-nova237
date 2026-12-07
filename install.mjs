#!/usr/bin/env node
// Installs the ui-ux-nova skill into a project (or your user folder) for one or more agents.
//
//   node install.mjs <target-dir> [--agent claude|codex|antigravity|all] [--force]   default agent: all
//   node install.mjs --user [--force]                    Claude Code, all projects: ~/.claude/skills
//
// claude      -> <target>/.claude/skills/ui-ux-nova
// codex       -> <target>/.agents/skills/ui-ux-nova
// antigravity -> <target>/.agent/skills/ui-ux-nova
//
// The skill folder in this repository is the single source. An existing copy is only replaced
// with --force (local edits in it would be lost).

import { cpSync, existsSync, rmSync, statSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const SOURCE = join(dirname(fileURLToPath(import.meta.url)), "ui-ux-nova");
const LOCATIONS = { claude: ".claude/skills", codex: ".agents/skills", antigravity: ".agent/skills" };
const USAGE =
  "Usage: node install.mjs <target-dir> [--agent claude|codex|antigravity|all] [--force]\n" +
  "       node install.mjs --user [--force]   (Claude Code, ~/.claude/skills)";

function fail(msg, code = 2) {
  console.error(msg);
  process.exit(code);
}

// Parse arguments: --agent x, --agent=x, --user, --force, one positional target.
const args = process.argv.slice(2);
let agent = "all";
let user = false;
let force = false;
const positional = [];
for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a === "--agent") agent = args[++i];
  else if (a.startsWith("--agent=")) agent = a.slice(8);
  else if (a === "--user") user = true;
  else if (a === "--force") force = true;
  else if (a === "-h" || a === "--help") fail(USAGE, 0);
  else if (a.startsWith("-")) fail(`Unknown option ${a}\n${USAGE}`);
  else positional.push(a);
}

if (agent !== "all" && !LOCATIONS[agent]) fail(`Unknown agent "${agent}"\n${USAGE}`);
if (user && agent !== "all" && agent !== "claude") {
  fail("--user is only supported for Claude Code. For other agents, install into a project folder.");
}
const target = user ? homedir() : positional[0];
if (!target || positional.length > 1) fail(USAGE);
if (!existsSync(target) || !statSync(target).isDirectory()) fail(`Target directory not found: ${target}`, 1);

const agents = user ? ["claude"] : agent === "all" ? Object.keys(LOCATIONS) : [agent];
let skipped = 0;
for (const a of agents) {
  const dest = resolve(target, LOCATIONS[a], "ui-ux-nova");
  if (existsSync(dest)) {
    if (!force) {
      console.log(`${a.padEnd(12)} skipped, already installed at ${dest} (use --force to replace it)`);
      skipped++;
      continue;
    }
    rmSync(dest, { recursive: true, force: true }); // only this skill's own folder
  }
  cpSync(SOURCE, dest, { recursive: true });
  console.log(`${a.padEnd(12)} -> ${dest}`);
}
process.exitCode = skipped === agents.length ? 1 : 0;
