#!/usr/bin/env node
// Copies the shared helper and references (and a plugin's own references/) into every skill, mirrors the skills to .agents/skills
// for Codex and Antigravity, and (with --zip) builds one Claude.ai upload zip per skill in dist/.
// --check fails when a copy is out of date, so CI catches an edit made to a copy instead of the source.
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const shared = join(root, "shared");
const agentsDir = join(root, ".agents", "skills");
const dist = join(root, "dist");
const check = process.argv.includes("--check");
const zip = process.argv.includes("--zip");

const marketplace = JSON.parse(readFileSync(join(root, ".claude-plugin", "marketplace.json"), "utf8"));

function files(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? files(p) : [p];
  });
}

const problems = [];
function sync(from, to) {
  for (const src of files(from)) {
    const dest = join(to, relative(from, src));
    if (check) {
      if (!existsSync(dest) || !readFileSync(dest).equals(readFileSync(src))) problems.push(relative(root, dest));
    } else {
      mkdirSync(join(dest, ".."), { recursive: true });
      cpSync(src, dest);
    }
  }
}

const skills = [];
for (const plugin of marketplace.plugins) {
  const skillsDir = join(root, plugin.source, "skills");
  for (const name of readdirSync(skillsDir)) {
    const dir = join(skillsDir, name);
    const head = readFileSync(join(dir, "SKILL.md"), "utf8").match(/^---\n([\s\S]*?)\n---/);
    const declared = head?.[1].match(/^name:\s*(.+)$/m)?.[1].trim();
    if (declared !== name) problems.push(`${relative(root, dir)}: SKILL.md name "${declared}" must equal the folder name`);
    if (!/^description:\s*\S/m.test(head?.[1] ?? "")) problems.push(`${relative(root, dir)}: SKILL.md needs a description`);
    if (skills.some((s) => s.name === name)) problems.push(`duplicate skill name ${name}`);
    sync(join(shared, "scripts"), join(dir, "scripts"));
    sync(join(shared, "references"), join(dir, "references"));
    sync(join(root, plugin.source, "references"), join(dir, "references"));
    skills.push({ name, dir });
  }
}

for (const { name, dir } of skills) sync(dir, join(agentsDir, name));
if (existsSync(agentsDir)) {
  for (const name of readdirSync(agentsDir)) {
    if (!skills.some((s) => s.name === name)) problems.push(`.agents/skills/${name} has no source skill; delete it`);
  }
}

if (problems.length) {
  console.error(`${check ? "Out of date" : "Problems"}:\n  ${problems.join("\n  ")}\nRun: node scripts/build.mjs`);
  process.exit(1);
}

if (zip) {
  rmSync(dist, { recursive: true, force: true });
  mkdirSync(dist);
  for (const { name, dir } of skills) {
    execFileSync("zip", ["-qr", join(dist, `${name}.zip`), name], { cwd: join(dir, "..") });
  }
  console.log(`Built ${skills.length} zips in dist/`);
}
console.log(`${check ? "Checked" : "Synced"} ${skills.length} skills`);
