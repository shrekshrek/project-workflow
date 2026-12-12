#!/usr/bin/env node

const fs = require("node:fs");
const path = require("node:path");

const repoRoot = path.resolve(__dirname, "..");
const requested = process.argv.slice(2);
// Rendered templates may intentionally link from their post-copy destination, so validate
// source/runtime docs by default and cover template structure with dedicated contract tests.
const roots = (requested.length > 0
  ? requested
  : [
    "README.md",
    "AGENTS.md",
    "docs",
  ]
).map((value) => path.resolve(repoRoot, value));

function walkMarkdown(target) {
  if (!fs.existsSync(target)) return [];
  const stat = fs.statSync(target);
  if (stat.isFile()) return target.endsWith(".md") ? [target] : [];
  return fs.readdirSync(target, { withFileTypes: true }).flatMap((entry) => (
    walkMarkdown(path.join(target, entry.name))
  ));
}

const { destinations, parseDestination, markdownAnchors } = require("./lib/markdown-destinations.cjs");
const anchorCache = new Map();

const files = roots.flatMap(walkMarkdown);
const missing = [];
let checked = 0;
let checkedFragments = 0;

for (const file of files) {
  for (const token of destinations(fs.readFileSync(file, "utf8"))) {
    let target;
    try {
      target = parseDestination(token);
      if (!target) continue;
    } catch {
      missing.push(`${path.relative(repoRoot, file)} -> malformed URI ${token}`);
      continue;
    }

    checked += 1;
    const resolved = target.path ? path.resolve(path.dirname(file), target.path) : file;
    if (!fs.existsSync(resolved)) {
      missing.push(`${path.relative(repoRoot, file)} -> ${token}`);
      continue;
    }
    if (target.fragment && resolved.endsWith(".md")) {
      checkedFragments += 1;
      if (!anchorCache.has(resolved)) anchorCache.set(resolved, markdownAnchors(fs.readFileSync(resolved, "utf8")));
      if (!anchorCache.get(resolved).has(target.fragment)) {
        missing.push(`${path.relative(repoRoot, file)} -> ${token} (missing fragment)`);
      }
    }
  }
}

if (missing.length > 0) {
  console.error("Missing local Markdown targets:");
  for (const item of [...new Set(missing)]) console.error(`- ${item}`);
  process.exit(1);
}

console.log(`Markdown links OK: ${checked} local destinations (${checkedFragments} fragments) across ${files.length} files.`);
