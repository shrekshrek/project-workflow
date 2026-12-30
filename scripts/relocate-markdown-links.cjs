#!/usr/bin/env node

const fs = require("node:fs");
const path = require("node:path");
const {
  destinations, rewriteDestinations, parseDestination, formatDestination, markdownAnchors,
} = require("./lib/markdown-destinations.cjs");

function walkMarkdown(root, staged = false) {
  return fs.readdirSync(root, { withFileTypes: true }).flatMap(entry => {
    const file = path.join(root, entry.name);
    if (entry.isDirectory()) return walkMarkdown(file, staged);
    if (entry.isFile() && entry.name.endsWith(".md")) return [file];
    if (staged) throw new Error(`Expected staged Markdown file: ${file}`);
    return [];
  });
}

function within(file, root) {
  const relative = path.relative(root, file);
  return relative !== ".." && !relative.startsWith(`..${path.sep}`) && !path.isAbsolute(relative);
}

function mapPath(file, moves) {
  for (const [from, to] of moves) {
    if (within(file, from)) return path.join(to, path.relative(from, file));
  }
  return file;
}

const stat = file => fs.lstatSync(file, { throwIfNoEntry: false });
const read = file => fs.readFileSync(file, "utf8");
// Accepted ADRs may be marked superseded, but their body stays frozen.
const frozenStatus = /^[ \t*-]*(?:状态|Status)[ \t*]*[:：][ \t*]*(?:Accepted|Superseded)\b.*$/im;

function prepareBatch(docs, stage, names) {
  const changes = path.join(docs, "specs/changes");
  const archive = path.join(changes, "archive");
  if (fs.realpathSync(changes) !== changes || (stat(archive) && !stat(archive).isDirectory())) {
    throw new Error(`Expected real changes and archive directories under ${docs}`);
  }
  const moves = new Map();
  for (const name of names) {
    const from = path.join(changes, name);
    const to = path.join(archive, name);
    if (path.basename(name) !== name || !/^\d{3}-.+/.test(name) || !stat(from)?.isDirectory()
        || moves.has(from) || stat(to)) throw new Error(`Invalid or occupied archive move: ${name}`);
    moves.set(from, to);
  }

  // The stage mirrors the original paths. Never apply a stale draft or edit unrelated history.
  const edits = new Map();
  const after = path.join(stage, "after");
  const before = path.join(stage, "before");
  if (within(stage, docs) || !stat(after)?.isDirectory() || !stat(before)?.isDirectory()) {
    throw new Error("Stage before/ and after/ in a temporary directory outside the project");
  }
  const snapshots = new Set(walkMarkdown(before, true));
  for (const draft of walkMarkdown(after, true)) {
    const relative = path.relative(after, draft);
    const file = path.join(docs, relative);
    const snapshot = path.join(before, relative);
    if ((within(file, changes) && file !== path.join(changes, "index.md") && mapPath(file, moves) === file) ||
        fs.realpathSync(path.dirname(file)) !== path.dirname(file) || (stat(file) && !stat(file).isFile())) {
      throw new Error(`Invalid archive edit: ${file}`);
    }
    const original = stat(file) ? read(file) : null;
    if ((snapshots.delete(snapshot) ? read(snapshot) : null) !== original) throw new Error(`File changed since staging: ${file}`);
    const content = read(draft);
    if (!["specs", "adr"].includes(relative.split(path.sep)[0]) && content !== original) {
      throw new Error(`Expected identical copies for link-only updates: ${file}`);
    }
    edits.set(file, { original, content });
  }
  if (snapshots.size) throw new Error(`Missing after copy for ${[...snapshots][0]}`);
  for (const from of moves.keys()) {
    const spec = edits.get(path.join(from, "spec.md"));
    if (!spec?.original || !spec.content.trim() || spec.original === spec.content) {
      throw new Error(`Missing prepared lifecycle change: ${from}/spec.md`);
    }
  }
  return { moves, edits, scan: docs, changes, archive };
}

// Compatibility mode: the caller already renamed a single directory.
function afterRename(from, to) {
  const changes = path.dirname(from);
  const archiveMove = path.basename(changes) === "changes" && to === path.join(changes, "archive", path.basename(from));
  if (!stat(to)?.isDirectory() || (archiveMove && (stat(from) || stat(path.dirname(to)).isSymbolicLink()))) {
    throw new Error(`Expected completed rename into a real directory: ${to}`);
  }
  return { moves: new Map([[from, to]]), edits: new Map(), scan: archiveMove ? changes : to };
}

function relocate({ moves, edits, scan, changes, archive }) {
  const reverse = new Map([...moves].map(([from, to]) => [to, from]));
  const checks = [];
  const writes = new Map();
  const blocked = [];
  const files = new Set(walkMarkdown(scan).map(file => archive ? file : mapPath(file, reverse)));
  for (const file of edits.keys()) files.add(file);

  for (const file of files) {
    const output = mapPath(file, moves);
    const staged = edits.get(file);
    const original = staged ? staged.original : read(archive ? file : output);
    const unstaged = archive && !staged && !within(file, changes);
    const frozen = archive && within(file, path.join(scan, "adr")) && frozenStatus.test(original ?? "");
    if (frozen && staged && original.replace(frozenStatus, "") !== staged.content.replace(frozenStatus, "")) {
      throw new Error(`Cannot edit frozen ADR body: ${file}`);
    }
    // Existing, unrelated links in a stationary index or area document stay untouched.
    const previous = staged && file === output ? new Set(destinations(original ?? "")) : null;
    const updated = rewriteDestinations(staged?.content ?? original, token => {
      const affected = file !== output || (previous && !previous.has(token));
      let target;
      try { target = parseDestination(token); }
      catch {
        if (!affected) return token;
        throw new Error(`${file}: malformed URI ${token}`);
      }
      if (!target) return token;
      const oldPath = target.path ? path.resolve(path.dirname(file), target.path) : file;
      const newPath = mapPath(oldPath, moves);
      if (!affected && oldPath === newPath && (unstaged || !edits.has(oldPath))) return token;
      if (oldPath !== newPath && (frozen || unstaged)) {
        blocked.push(`${frozen ? "frozen ADR" : "unstaged link"}: ${file} -> ${token}`);
        return token;
      }
      checks.push({ output, token, newPath, fragment: target.fragment });
      if (!target.path || (file === output && oldPath === newPath)) return token;
      let relative = path.relative(path.dirname(output), newPath).split(path.sep).join("/") || ".";
      if (target.path.endsWith("/")) relative += "/";
      return formatDestination(token, relative);
    });
    if (original !== updated) writes.set(output, { original, updated });
  }

  function verify(preflight) {
    const anchors = new Map();
    for (const { output, token, newPath, fragment } of checks) {
      const proposed = preflight && writes.has(newPath) ? writes.get(newPath).updated : undefined;
      const physical = preflight && archive ? mapPath(newPath, reverse) : newPath;
      if (proposed === undefined && !fs.existsSync(physical)) {
        throw new Error(`missing local targets: ${output} -> ${token}`);
      }
      if (fragment && newPath.endsWith(".md")) {
        if (!anchors.has(newPath)) anchors.set(newPath, markdownAnchors(proposed ?? read(physical)));
        if (!anchors.get(newPath).has(fragment)) throw new Error(`missing fragment: ${output} -> ${token}`);
      }
    }
  }

  if (blocked.length) throw new Error(blocked.join("\n"));
  verify(true);
  // Undo in reverse order so relocated records are restored before their directories move back.
  const undo = [];
  try {
    if (archive) {
      if (!stat(archive)) {
        fs.mkdirSync(archive);
        undo.push(() => fs.rmdirSync(archive));
      }
      for (const [from, to] of moves) {
        if (stat(to)) throw new Error(`Archive destination occupied: ${to}`);
        fs.renameSync(from, to);
        undo.push(() => fs.renameSync(to, from));
      }
    }
    for (const [file, { original, updated }] of writes) {
      if (original === null) {
        const fd = fs.openSync(file, "wx");
        undo.push(() => fs.unlinkSync(file));
        try { fs.writeFileSync(fd, updated); } finally { fs.closeSync(fd); }
      } else {
        if (!stat(file)?.isFile() || read(file) !== original) throw new Error(`File changed during relocation: ${file}`);
        undo.push(() => { if (read(file) !== original) fs.writeFileSync(file, original); });
        fs.writeFileSync(file, updated);
      }
    }
    verify(false);
  } catch (error) {
    for (const restore of undo.reverse()) {
      try { restore(); } catch (failure) { console.error(`Archive recovery failed: ${failure.message}`); }
    }
    throw error;
  }
  console.log(`Archive links OK: ${moves.size} moves, ${checks.length} destinations checked, ${writes.size} files updated.`);
  const root = archive ? path.dirname(scan) : process.cwd();
  const updated = [...writes.keys()].map(file => path.relative(root, file).split(path.sep).join("/"));
  console.log(`Updated files: ${JSON.stringify(updated.sort())}`);
}

const args = process.argv.slice(2);
try {
  if (args[0] === "--archive" && args.length >= 4) {
    relocate(prepareBatch(fs.realpathSync(args[1]), fs.realpathSync(args[2]), args.slice(3)));
  } else if (args.length === 2 && args[0] !== "--archive") {
    relocate(afterRename(path.resolve(args[0]), path.resolve(args[1])));
  } else {
    console.error("Usage: relocate-markdown-links.cjs --archive <docs> <stage> <feature>... | <old-dir> <new-dir>");
    process.exitCode = 2;
  }
} catch (error) {
  console.error(`Archive link relocation failed: ${error.message}`);
  process.exitCode = 1;
}
