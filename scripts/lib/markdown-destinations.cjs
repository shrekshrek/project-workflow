// Mask code without changing character offsets. Rewrites then touch only destination
// ranges in the original document, even around code labels, titles and CRLF breaks.
const mask = text => text.replace(/[^\r\n]/g, "\0");

function maskInlineCode(paragraph) {
  let result = "";
  let start = 0;
  const ticks = /`+/g;
  for (let open; (open = ticks.exec(paragraph));) {
    let close;
    while ((close = ticks.exec(paragraph)) && close[0].length !== open[0].length) {}
    if (!close) break;
    result += paragraph.slice(start, open.index) + mask(paragraph.slice(open.index, ticks.lastIndex));
    start = ticks.lastIndex;
  }
  return result + paragraph.slice(start);
}

function columns(space, column = 0) {
  for (const c of space) column += c === "\t" ? 4 - column % 4 : 1;
  return column;
}

function markdownProse(content, keepInline = false) {
  const lists = [0]; // Content columns survive blank lines, including in nested lists.
  let fence;
  let canIndent = true;
  const prose = content.split("\n").map((line, i, lines) => {
    if (!line.trim()) { canIndent = true; return line; }
    const prefix = line.match(/^[ \t]*/)[0];
    let body = line.slice(prefix.length);
    let indent = columns(prefix);
    // An unindented paragraph continuation still belongs to the current item.
    if (!canIndent && indent < lists.at(-1) && !/^(?:[-+*#>`~_]|\d{1,9}[.)]\s)/.test(body)) return line;
    while (indent < lists.at(-1)) { lists.pop(); fence = null; canIndent = true; }
    while (!fence && indent < lists.at(-1) + 4) {
      if (/^([-*_])(?:[ \t]*\1){2,}\s*$/.test(body)) { canIndent = true; return line; }
      const item = body.match(/^([-+*]|(\d{1,9})[.)])([ \t]+|(?=\r?$))/);
      if (!item || (!canIndent && item[2] && item[2] !== "1")) break;
      body = body.slice(item[0].length);
      const start = indent + item[1].length;
      canIndent = true;
      if (!body.trim()) {
        if (lines[i + 1]?.trim()) lists.push(start + 1);
        return line;
      }
      indent = columns(item[3], start);
      // Five or more spaces after a marker start indented code.
      lists.push(indent <= start + 4 ? indent : start + 1);
    }
    if (indent >= lists.at(-1) + 4) {
      // Wrapped prose can contain inline links but cannot start headings or definitions.
      return canIndent ? mask(line) : body.padStart(line.length, "\t");
    }
    const marker = body.match(/^(`{3,}|~{3,})/)?.[1];
    if (fence || marker) {
      if (!fence) fence = marker;
      else if (marker && marker.startsWith(fence) && !body.slice(marker.length).trim()) fence = null;
      canIndent = true;
      return mask(line);
    }
    canIndent = /^#{1,6}\s/.test(body);
    return body.padStart(line.length);
  }).join("\n");
  if (keepInline) return prose;
  return prose.split(/(\r?\n[ \t]*\r?\n)/).map(maskInlineCode).join("")
    .replace(/\\[\\[\]]/g, mask);
}

const normalize = label => label.trim().replace(/\s+/g, " ").toLowerCase();

function scan(content) {
  const ranges = [];
  const definition = /^ *\[([^\]\r\n]+)\]:[ \t]*(?:\r?\n[ \t]*)?(<[^>\r\n]+>|[^\s\0]+)[^\r\n]*/gm;
  const body = markdownProse(content).replace(definition, (line, label, token, offset) => {
    const start = offset + line.indexOf(token, line.indexOf("]:") + 2);
    ranges.push({ start, end: start + token.length, label: normalize(label) });
    return mask(line);
  });
  const link = /!?\[[^\]\n]*\]\([ \t]*(?:\r?\n[ \t]*)?/g;
  const closing = /(?:\s+(?:"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|\((?:[^)\\]|\\.)*\)))?\s*\)/y;
  for (let match; (match = link.exec(body));) {
    const start = link.lastIndex;
    const angled = body[start] === "<";
    let depth = 0;
    for (let i = start; i < body.length; i++) {
      const c = body[i];
      if (c === "\\") { i++; continue; }
      if (angled) {
        if (c === "\n" || c === "\r") break;
        if (c !== ">") continue;
        i++;
      } else if (depth || (c !== ")" && !/\s/.test(c))) {
        if (/\s/.test(c)) break;
        if (c === "(") depth++;
        if (c === ")") depth--;
        continue;
      }
      closing.lastIndex = i;
      if (closing.test(body)) {
        if (i > start) ranges.push({ start, end: i });
        link.lastIndex = closing.lastIndex;
      }
      break;
    }
  }
  return { body, ranges: ranges.sort((a, b) => a.start - b.start) };
}

// Build-time references include only used definitions. Validation and relocation
// also inspect unused definitions so their targets survive future edits.
function referencedDestinations(content) {
  const { body, ranges } = scan(content);
  const labels = new Set();
  for (const match of body.matchAll(/!?\[([^\]\n]+)\](?:\[([^\]\n]*)\])?(?!\()/g)) {
    labels.add(normalize(match[2] || match[1]));
  }
  return ranges.filter(({ label }) => !label || labels.has(label))
    .map(({ start, end }) => content.slice(start, end));
}

function destinations(content) {
  return scan(content).ranges.map(({ start, end }) => content.slice(start, end));
}

function rewriteDestinations(content, transform) {
  let output = "";
  let cursor = 0;
  for (const { start, end } of scan(content).ranges) {
    output += content.slice(cursor, start) + transform(content.slice(start, end));
    cursor = end;
  }
  return output + content.slice(cursor);
}

function decodePath(raw) {
  return decodeURIComponent(raw.replace(/\\([()<>\\])/g, "$1"));
}

function parseDestination(token) {
  const angled = token.startsWith("<") && token.endsWith(">");
  const raw = angled ? token.slice(1, -1) : token;
  if (!raw || /^(?:\/|[a-z][a-z0-9+.-]*:)/i.test(raw)) return null;
  const pathname = raw.split(/[?#]/, 1)[0];
  const suffix = raw.slice(pathname.length);
  const hash = suffix.indexOf("#");
  const fragment = hash === -1 ? null : decodeURIComponent(suffix.slice(hash + 1).split("?", 1)[0]);
  return { path: decodePath(pathname), suffix, fragment, angled };
}

// Preserve the existing spelling of unchanged path segments (including percent
// escapes and Unicode) and keep the query and fragment byte-for-byte.
function formatDestination(token, newPath) {
  const target = parseDestination(token);
  if (!target || newPath === target.path) return token;
  const raw = target.angled ? token.slice(1, -1) : token;
  const old = raw.split(/[?#]/, 1)[0].split("/");
  const parts = newPath.split("/");
  const path = parts.map((part, i) => {
    const previous = old[old.length - parts.length + i];
    if (previous !== undefined && decodePath(previous) === part) return previous;
    return part.replace(/[\s%?#<>\\()]/g, c => c === "(" ? "%28" : c === ")" ? "%29" : encodeURIComponent(c));
  }).join("/");
  const result = path + target.suffix;
  return target.angled ? `<${result}>` : result;
}

function headingSlug(value) {
  return value
    .replace(/<[^>]*>/g, "")
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[`*_~]/g, "")
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\p{M}_\-\s]/gu, "")
    .replace(/\s/g, "-");
}

function markdownAnchors(content) {
  const anchors = new Set();
  const counts = new Map();
  for (const line of markdownProse(content, true).split(/\r?\n/)) {
    for (const match of line.matchAll(/<a\s+(?:name|id)=["']([^"']+)["'][^>]*>/gi)) anchors.add(match[1]);
    const heading = line.match(/^ *#{1,6}\s+(.+?)\s*#*\s*$/)?.[1];
    if (!heading) continue;
    const base = headingSlug(heading);
    const seen = counts.get(base) ?? 0;
    counts.set(base, seen + 1);
    anchors.add(seen === 0 ? base : `${base}-${seen}`);
  }
  return anchors;
}

module.exports = { destinations, referencedDestinations, rewriteDestinations, parseDestination, formatDestination, markdownAnchors };
