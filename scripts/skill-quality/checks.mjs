// Vendored from apipoj skill-lint (MIT, same owner). Scores a SKILL.md against the Uber skills rubric.
// Checks for the skill linter. Pure functions over text; the only I/O is the
// injectable `exists` predicate used by the reference check.
import { existsSync } from 'node:fs';
import { basename, dirname, resolve } from 'node:path';

export const TOKEN_LIMIT = 100;
export const LINE_LIMIT = 500;
export const MIN_STEPS = 3;
export const STEP_PASS_RATIO = 0.7;
export const MAX_STEP_SENTENCES = 2;
export const MAX_CHAINED_ACTIONS = 2;
export const MIN_RECOVERY_ROWS = 2;

// Weights sum to 100. Check 1 is N/A for instruction files (no frontmatter expected).
export const SKILL_CHECKS = {
  frontmatter: { id: 'frontmatter', num: 1, label: 'frontmatter name + description', weight: 20 },
  bodyLength: { id: 'body-length', num: 2, label: 'body under 500 lines', weight: 10 },
  numberedSteps: { id: 'numbered-steps', num: 3, label: 'numbered steps (>= 3)', weight: 15 },
  stepQuality: { id: 'step-quality', num: 4, label: 'step quality', weight: 20 },
  errorTable: { id: 'error-table', num: 5, label: 'error-recovery table', weight: 15 },
  references: { id: 'references', num: 6, label: 'referenced files exist', weight: 20 },
};

// Tool descriptions only get the length and usage-signal checks.
export const TOOL_CHECKS = {
  length: { id: 'tool-length', num: 'T1', label: 'description <= ~100 tokens', weight: 50 },
  signal: { id: 'tool-usage-signal', num: 'T2', label: 'when-to-use / when-not signal', weight: 50 },
};

// A fence opens with 3+ backticks or tildes and closes with the same character
// repeated at least as many times, and nothing else on the line.
const FENCE_OPEN_RE = /^\s*(`{3,}|~{3,})(.*)$/;
const FENCE_CLOSE_RE = /^\s*(`{3,}|~{3,})\s*$/;
const ORDERED_RE = /^( {0,3})(\d{1,3})[.)]\s+(.*)$/;
const SEPARATOR_RE = /^\s*\|?\s*:?-{2,}:?\s*(?:\|\s*:?-{2,}:?\s*)*\|?\s*$/;
const PATH_RE = /(?:^|[\s(`'"])(?:\.{1,2}\/)?[\w@.-]+\/[\w@./-]+|\b[\w-]+\.(?:md|sh|py|mjs|cjs|ts|js|json|ya?ml|toml)\b/;
const VERB_RE = /\b(run|check|verify|confirm|expect|open)\b|ตรวจ|ยืนยัน|รัน|เปิด/i;
const ERROR_HEADER_RE = /\b(fail\w*|error\w*|symptom\w*|problem\w*|issue\w*|if)\b|อาการ|ปัญหา|ข้อผิดพลาด/i;
const FIX_HEADER_RE = /\b(fix\w*|recover\w*|action\w*|resolution|resolve\w*|solution|remedy|do)\b|แก้|วิธี/i;
const TRIVIAL_FIX_RE = /\b(try again|try once more|retry|re-?run|again|later|once more)\b|ลองใหม่|ลองอีกครั้ง/gi;
// Skill-local directories. A path whose first segment is one of these is a local reference.
// Other bare names (AGENTS.md, app/agent.py, tests/eval/x.yaml) usually belong to the user's project.
const LOCAL_DIRS = ['scripts', 'references', 'assets', 'templates', 'examples', 'bin'];
// Local refs in prose and inline code: ./x and ../x paths, or paths under LOCAL_DIRS.
const REL_REF_RE = new RegExp(
  `(?<![\\w/:.@-])((?:\\.{1,2}\\/[\\w@./%-]*[\\w@-]|(?:${LOCAL_DIRS.join('|')})\\/[\\w@./%-]*[\\w@-]))(?![\\w@/*<{$-])`,
  'g',
);
// Markdown link targets: [text](target) or [text](target "title").
const MD_LINK_RE = /\]\(\s*<?([^)\s>]+)>?(?:\s+"[^"]*")?\s*\)/g;
// A whole inline code span.
const CODE_SPAN_RE = /`([^`\n]+)`/g;
// An inline code span that is only a relative path token, e.g. `scripts/x.sh` or `../setup.sh`.
const PATH_TOKEN_RE = /^(?:\.{1,2}\/)*[\w@~%.-]+(?:\/[\w@~%.-]+)*$/;
const SCHEME_RE = /^[a-z][a-z0-9+.-]*:/i;
// A ref right after "→", "->" or "(" that follows a `/skill-name` token points into a sibling skill.
const CROSS_SKILL_PREFIX_RE = /(?:→|->|\()\s*`?$/;
const SLASH_SKILL_RE = /`\/[a-z0-9][\w-]*`/i;
// Absolute paths outside the skill dir: warnings only.
const ABS_REF_RE = /(?<![\w/:.@-])(\/(?:home|workspace|Users|tmp|opt|usr|srv)\/[\w@./~-]*[\w@~-])/g;
const USAGE_SIGNAL_RE = /\b(?:use (?:this|these|it|when|to|only|for|instead|if)|when to use|when not to|do not|does not|don'?t|never|not for|only when|only use|instead of|avoid)\b|ใช้เมื่อ|ใช้ได้เมื่อ|ไม่ควรใช้|ใช้เฉพาะ|ห้ามใช้/i;

export function round2(n) {
  return Math.round(n * 100) / 100;
}

// ~chars/4 for ASCII, ~1 token per 2 non-ASCII chars (Thai, CJK, ...).
export function estimateTokens(text) {
  let ascii = 0;
  let other = 0;
  for (const ch of text) {
    if (ch.codePointAt(0) < 128) ascii += 1;
    else other += 1;
  }
  return Math.ceil(ascii / 4 + other / 2);
}

// Block scalar header: `>`, `|`, optional chomping/indent indicator, optional comment.
const BLOCK_HEADER_RE = /^([>|])(?:[+-]\d?|\d[+-]?)?(?:\s+#.*)?$/;
const isIndented = (line) => /^\s/.test(line);

// Value of a single-line scalar: quoted text, or plain text without a trailing comment.
// A value that is only a comment becomes ''.
function parseScalar(raw) {
  const quote = raw[0];
  if (quote === '"' || quote === "'") {
    const close = raw.indexOf(quote, 1);
    if (close > 0) return raw.slice(1, close);
  }
  return raw.replace(/(^|\s)#.*$/, '').trim();
}

// Minimal YAML reader: top-level `key: value` pairs with `>` / `|` block scalars,
// multi-line plain scalars (indented continuation lines) and `#` comments.
function parseYamlLite(lines) {
  const data = {};
  for (let i = 0; i < lines.length; i += 1) {
    const match = /^([A-Za-z_][\w-]*)\s*:(.*)$/.exec(lines[i]);
    if (!match) continue;
    const raw = match[2].trim();
    const block = BLOCK_HEADER_RE.exec(raw);
    let value;
    if (block) {
      const folded = block[1] === '>';
      const chunk = [];
      while (i + 1 < lines.length && (lines[i + 1].trim() === '' || isIndented(lines[i + 1]))) {
        i += 1;
        chunk.push(lines[i].trim());
      }
      value = (folded ? chunk.filter(Boolean).join(' ') : chunk.join('\n')).trim();
    } else {
      value = parseScalar(raw);
      // Continuation lines only extend an unquoted, comment-free plain scalar.
      const extendable = raw[0] !== '"' && raw[0] !== "'" && !/(^|\s)#/.test(raw);
      let pendingBlank = 0;
      while (extendable && i + 1 < lines.length && (lines[i + 1].trim() === '' || isIndented(lines[i + 1]))) {
        const next = lines[i + 1].trim();
        if (next.startsWith('#')) break;
        i += 1;
        if (next === '') {
          pendingBlank += 1;
          continue;
        }
        value = value === '' ? next : `${value}${pendingBlank ? '\n'.repeat(pendingBlank) : ' '}${next}`;
        pendingBlank = 0;
      }
    }
    data[match[1]] = value;
  }
  return data;
}

function trimTrailingBlank(lines) {
  const out = lines.slice();
  while (out.length && out.at(-1).trim() === '') out.pop();
  return out;
}

// bodyStartLine is the 1-based file line of bodyLines[0].
export function splitFrontmatter(text) {
  const lines = text.split(/\r?\n/);
  if (lines[0]?.trim() !== '---') {
    return { hasFrontmatter: false, data: {}, bodyLines: trimTrailingBlank(lines), bodyStartLine: 1 };
  }
  const end = lines.findIndex((line, i) => i > 0 && line.trim() === '---');
  if (end === -1) {
    return { hasFrontmatter: false, malformed: true, data: {}, bodyLines: trimTrailingBlank(lines), bodyStartLine: 1 };
  }
  return {
    hasFrontmatter: true,
    data: parseYamlLite(lines.slice(1, end)),
    bodyLines: trimTrailingBlank(lines.slice(end + 1)),
    bodyStartLine: end + 2,
  };
}

// Marks each line as inside a fenced code block (fence lines included). A fence
// only closes on a line of the same character with at least the opening length,
// so a ``` line inside a ```` block is content.
export function annotateFences(lines) {
  let open = null;
  return lines.map((text) => {
    if (open) {
      const close = FENCE_CLOSE_RE.exec(text);
      if (close && close[1][0] === open.char && close[1].length >= open.length) open = null;
      return { text, inFence: true };
    }
    const start = FENCE_OPEN_RE.exec(text);
    // A backtick fence's info string cannot contain a backtick (CommonMark).
    if (start && !(start[1][0] === '`' && start[2].includes('`'))) {
      open = { char: start[1][0], length: start[1].length };
      return { text, inFence: true };
    }
    return { text, inFence: false };
  });
}

// A step is an ordered-list item plus the lines that belong to it (continuation,
// nested content, and a fenced block directly after it). `list` numbers the
// contiguous ordered list each item belongs to; a heading, bullet, table, rule or
// unindented paragraph after a blank line ends the list.
export function findSteps(bodyLines, offset = 0) {
  const ann = annotateFences(bodyLines);
  const steps = [];
  let cur = null;
  let list = null;
  let nextList = 0;
  let blank = false;
  ann.forEach(({ text, inFence }, i) => {
    if (inFence) {
      if (cur) {
        cur.fenced = true;
        cur.raw.push(text);
      }
      return;
    }
    if (text.trim() === '') {
      blank = true;
      return;
    }
    const item = ORDERED_RE.exec(text);
    if (item) {
      if (list === null) {
        list = nextList;
        nextList += 1;
      }
      cur = { line: offset + i + 1, prose: [item[3]], raw: [item[3]], fenced: false, list };
      steps.push(cur);
      blank = false;
      return;
    }
    if (!cur) return;
    const indented = /^\s/.test(text);
    const structural = /^#{1,6}\s/.test(text)
      || (!indented && /^(?:[-*+]\s|\||(?:-{3,}|\*{3,})\s*$)/.test(text));
    if (structural || (blank && !indented)) {
      cur = null;
      list = null;
      blank = false;
      return;
    }
    blank = false;
    cur.prose.push(text.trim());
    cur.raw.push(text);
  });
  return steps;
}

export function analyzeStep(step) {
  const raw = step.raw.join('\n');
  const prose = step.prose.join(' ').replace(/`[^`]*`/g, ' X ');
  const sentences = prose.split(/[.!?。]+(?=\s|$)/).map((s) => s.trim()).filter(Boolean).length;
  const chained = (prose.match(/\s(?:and then|then)\s/gi) ?? []).length;
  const concrete = step.fenced
    || /`[^`\n]+`/.test(raw)
    || /https?:\/\//.test(raw)
    || PATH_RE.test(raw)
    || VERB_RE.test(raw);
  const problems = [];
  if (sentences > MAX_STEP_SENTENCES) problems.push(`${sentences} sentences`);
  if (chained >= MAX_CHAINED_ACTIONS) problems.push(`${chained} chained "then" actions`);
  if (!concrete) problems.push('no concrete command or check');
  return { line: step.line, good: problems.length === 0, problems };
}

// Splits a table row on unescaped pipes. `\|` is a literal pipe inside a cell;
// the outer pipes of the row are not cells.
function splitRow(line) {
  const row = line.trim();
  const cells = [];
  let cell = '';
  for (let i = 0; i < row.length; i += 1) {
    if (row[i] === '\\' && row[i + 1] === '|') {
      cell += '|';
      i += 1;
    } else if (row[i] === '|') {
      cells.push(cell);
      cell = '';
    } else {
      cell += row[i];
    }
  }
  cells.push(cell);
  if (row.startsWith('|')) cells.shift();
  if (row.endsWith('|') && !row.endsWith('\\|')) cells.pop();
  return cells.map((c) => c.trim());
}

export function findTables(bodyLines, offset = 0) {
  const ann = annotateFences(bodyLines);
  const tables = [];
  for (let i = 0; i + 1 < bodyLines.length; i += 1) {
    const sep = bodyLines[i + 1];
    if (ann[i].inFence || ann[i + 1].inFence) continue;
    if (!bodyLines[i].includes('|') || !sep.includes('|') || !SEPARATOR_RE.test(sep)) continue;
    const header = splitRow(bodyLines[i]);
    const rows = [];
    let j = i + 2;
    while (j < bodyLines.length && !ann[j].inFence && bodyLines[j].includes('|') && bodyLines[j].trim() !== '') {
      rows.push(splitRow(bodyLines[j]));
      j += 1;
    }
    tables.push({ line: offset + i + 1, header, rows });
    i = j - 1;
  }
  return tables;
}

// A fix is trivial when, after removing retry-style words, fewer than two words remain.
export function isTrivialFix(text) {
  const rest = text
    .replace(TRIVIAL_FIX_RE, ' ')
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ')
    .trim();
  return rest.split(/\s+/).filter(Boolean).length < 2;
}

function makeCheck(def, status, reason, ratio) {
  let points = 0;
  if (ratio !== undefined) points = round2(def.weight * ratio);
  else if (status === 'pass') points = def.weight;
  return { id: def.id, num: def.num, label: def.label, weight: def.weight, status, points, reason };
}

function naCheck(def, reason) {
  return { id: def.id, num: def.num, label: def.label, weight: def.weight, status: 'na', points: 0, reason };
}

export function checkFrontmatter(fm, def) {
  if (!fm.hasFrontmatter) {
    return makeCheck(def, 'fail', fm.malformed ? 'frontmatter block is not closed with ---' : 'no frontmatter block (---)');
  }
  const problems = [];
  if (!fm.data.name) problems.push('missing name');
  if (!fm.data.description) problems.push('missing description');
  const tokens = fm.data.description ? estimateTokens(fm.data.description) : 0;
  if (tokens > TOKEN_LIMIT) problems.push(`description ~${tokens} tokens (> ${TOKEN_LIMIT})`);
  if (problems.length) return makeCheck(def, 'fail', problems.join('; '));
  return makeCheck(def, 'pass', `name present, description ~${tokens} tokens`);
}

export function checkBodyLength(bodyLines, def) {
  const n = bodyLines.length;
  return n < LINE_LIMIT
    ? makeCheck(def, 'pass', `${n} lines`)
    : makeCheck(def, 'fail', `body is ${n} lines (limit: under ${LINE_LIMIT})`);
}

// Steps count per contiguous ordered list: one list needs MIN_STEPS items.
export function checkNumberedSteps(steps, def) {
  const sizes = new Map();
  for (const step of steps) sizes.set(step.list, (sizes.get(step.list) ?? 0) + 1);
  const longest = Math.max(0, ...sizes.values());
  if (longest >= MIN_STEPS) return makeCheck(def, 'pass', `${longest} numbered steps in one list`);
  if (steps.length === 0) return makeCheck(def, 'fail', `no numbered steps, need ${MIN_STEPS} in one list`);
  return makeCheck(def, 'fail', `longest numbered list has ${longest} item(s), need ${MIN_STEPS} in one contiguous list (${steps.length} item(s) in ${sizes.size} list(s))`);
}

export function checkStepQuality(steps, def) {
  if (steps.length === 0) return makeCheck(def, 'fail', 'no numbered steps to assess', 0);
  const analyses = steps.map(analyzeStep);
  const good = analyses.filter((a) => a.good).length;
  const ratio = good / analyses.length;
  const bad = analyses
    .filter((a) => !a.good)
    .slice(0, 3)
    .map((a) => `line ${a.line}: ${a.problems.join(', ')}`);
  const reason = `${good}/${steps.length} steps pass` + (bad.length ? ` (${bad.join('; ')})` : '');
  return makeCheck(def, ratio >= STEP_PASS_RATIO ? 'pass' : 'fail', reason, ratio);
}

export function checkErrorTable(tables, def) {
  let closest = null;
  for (const table of tables) {
    if (!table.header.some((h) => ERROR_HEADER_RE.test(h))) continue;
    const fixIdx = table.header.findIndex((h) => FIX_HEADER_RE.test(h));
    if (fixIdx < 0) continue;
    const valid = table.rows.filter((row) => {
      const fix = row[fixIdx] ?? '';
      return fix !== '' && !isTrivialFix(fix);
    }).length;
    if (valid >= MIN_RECOVERY_ROWS) {
      return makeCheck(def, 'pass', `table at line ${table.line} has ${valid} recovery rows`);
    }
    closest = closest ?? `table at line ${table.line} has ${valid} non-trivial fix row(s), need ${MIN_RECOVERY_ROWS}`;
  }
  return makeCheck(def, 'fail', closest ?? 'no table with failure/error and fix/action headers');
}

// "`/other-skill` → `references/x.md`" points into a sibling skill: not local.
function isCrossSkillRef(text, index) {
  const before = text.slice(Math.max(0, index - 48), index);
  return CROSS_SKILL_PREFIX_RE.test(before.slice(-12)) && SLASH_SKILL_RE.test(before);
}

// Refs are matched on their decoded form (%20 is a space), so the existence check
// sees the real file name.
function decodeRef(ref) {
  try {
    return decodeURIComponent(ref);
  } catch {
    return ref;
  }
}

// A markdown link target is local when it is a relative path, not a URL, anchor,
// absolute path or placeholder.
function isLocalLinkTarget(target) {
  return target !== '' && !SCHEME_RE.test(target) && !/^[/#]/.test(target) && !/[<>{}*$]/.test(target);
}

// An inline code span is a local reference only when it is a whole relative path that
// starts with ./ or ../, or whose first segment is a LOCAL_DIRS entry.
function isLocalCodePath(code) {
  if (!PATH_TOKEN_RE.test(code)) return false;
  if (/^\.{1,2}\//.test(code)) return true;
  const [first, ...rest] = code.split('/');
  return rest.length > 0 && LOCAL_DIRS.includes(first);
}

export function checkReferences(bodyLines, offset, dir, exists, def) {
  const rel = new Map();
  const abs = new Map();
  // Fenced code is example text, not references to files: skip every line inside a fence.
  annotateFences(bodyLines).forEach(({ text, inFence }, i) => {
    if (inFence) return;
    const line = offset + i + 1;
    const addRel = (ref, index) => {
      if (isCrossSkillRef(text, index)) return;
      const key = decodeRef(ref);
      if (!rel.has(key)) rel.set(key, line);
    };
    for (const m of text.matchAll(MD_LINK_RE)) {
      const target = m[1].split(/[?#]/)[0];
      if (isLocalLinkTarget(target)) addRel(target, m.index + m[0].indexOf(m[1]));
    }
    for (const m of text.matchAll(CODE_SPAN_RE)) {
      if (isLocalCodePath(m[1])) addRel(m[1], m.index + 1);
    }
    for (const m of text.matchAll(REL_REF_RE)) addRel(m[1], m.index);
    for (const m of text.matchAll(ABS_REF_RE)) {
      const p = m[1];
      if (!abs.has(p)) abs.set(p, line);
    }
  });
  const warnings = [...abs]
    .filter(([p]) => !exists(p))
    .map(([p, line]) => `absolute path missing: ${p} (line ${line})`);
  if (rel.size === 0) return { check: makeCheck(def, 'pass', 'no local file references'), warnings };
  const missing = [...rel]
    .filter(([ref]) => !exists(resolve(dir, ref)))
    .map(([ref, line]) => `${ref} (line ${line})`);
  if (missing.length) {
    return { check: makeCheck(def, 'fail', `missing: ${missing.slice(0, 4).join(', ')}`), warnings };
  }
  return { check: makeCheck(def, 'pass', `${rel.size} local reference(s) exist`), warnings };
}

export function scoreChecks(checks) {
  const applicable = checks.filter((c) => c.status !== 'na');
  const total = applicable.reduce((sum, c) => sum + c.weight, 0);
  const got = applicable.reduce((sum, c) => sum + c.points, 0);
  return total === 0 ? 0 : Math.round((got / total) * 100);
}

// kind: 'skill' (SKILL.md, frontmatter expected) or 'instructions' (check 1 is N/A).
export function lintMarkdown({ text, file, kind = 'skill', exists = existsSync }) {
  const dir = dirname(file);
  const fm = splitFrontmatter(text);
  const offset = fm.bodyStartLine - 1;
  const steps = findSteps(fm.bodyLines, offset);
  const tables = findTables(fm.bodyLines, offset);
  const refs = checkReferences(fm.bodyLines, offset, dir, exists, SKILL_CHECKS.references);
  const checks = [
    kind === 'instructions'
      ? naCheck(SKILL_CHECKS.frontmatter, 'instruction file: frontmatter not expected')
      : checkFrontmatter(fm, SKILL_CHECKS.frontmatter),
    checkBodyLength(fm.bodyLines, SKILL_CHECKS.bodyLength),
    checkNumberedSteps(steps, SKILL_CHECKS.numberedSteps),
    checkStepQuality(steps, SKILL_CHECKS.stepQuality),
    checkErrorTable(tables, SKILL_CHECKS.errorTable),
    refs.check,
  ];
  const name = fm.data.name
    || (basename(file) === 'SKILL.md' ? basename(dir) : basename(file).replace(/\.md$/, ''));
  return { name, score: scoreChecks(checks), checks, warnings: refs.warnings };
}

export function lintToolDescription(text) {
  const tokens = estimateTokens(text);
  const lengthOk = tokens <= TOKEN_LIMIT;
  const signalOk = USAGE_SIGNAL_RE.test(text);
  const checks = [
    makeCheck(
      { ...TOOL_CHECKS.length },
      lengthOk ? 'pass' : 'warn',
      `~${tokens} tokens${lengthOk ? '' : ` (> ${TOKEN_LIMIT})`}`,
    ),
    makeCheck(
      { ...TOOL_CHECKS.signal },
      signalOk ? 'pass' : 'warn',
      signalOk ? 'has usage guidance' : 'no "use when / do not use / instead of" signal',
    ),
  ];
  return { tokens, score: scoreChecks(checks), checks };
}

// --- tool description extraction (TypeScript source) -------------------------

function unescapeChar(c) {
  if (c === 'n') return '\n';
  if (c === 't') return '\t';
  return c;
}

// Reads a string literal starting at src[i]. Template literals with ${...} are
// flagged dynamic and their value is not usable.
function readString(src, i) {
  const quote = src[i];
  let j = i + 1;
  let value = '';
  let dynamic = false;
  while (j < src.length) {
    const c = src[j];
    if (c === '\\') {
      value += unescapeChar(src[j + 1] ?? '');
      j += 2;
      continue;
    }
    if (c === quote) return { value, end: j + 1, dynamic };
    if (quote === '`' && c === '$' && src[j + 1] === '{') {
      dynamic = true;
      j = skipBraces(src, j + 1);
      continue;
    }
    value += c;
    j += 1;
  }
  return { value, end: src.length, dynamic };
}

function skipBraces(src, start) {
  let depth = 0;
  let j = start;
  while (j < src.length) {
    const c = src[j];
    if (c === '"' || c === "'" || c === '`') {
      j = readString(src, j).end;
      continue;
    }
    if (c === '{') depth += 1;
    else if (c === '}') {
      depth -= 1;
      if (depth === 0) return j + 1;
    }
    j += 1;
  }
  return j;
}

// Returns the index where a property value ends (top-level comma, or a closing bracket).
function scanExpression(src, start) {
  let depth = 0;
  let i = start;
  while (i < src.length) {
    const c = src[i];
    if (c === '"' || c === "'" || c === '`') {
      i = readString(src, i).end;
      continue;
    }
    if (c === '(' || c === '[' || c === '{') depth += 1;
    else if (c === ')' || c === ']' || c === '}') {
      if (depth === 0) break;
      depth -= 1;
    } else if ((c === ',' || c === ';') && depth === 0) break;
    i += 1;
  }
  return i;
}

// `a + b` concatenates literals; `cond ? a : b` yields one description per branch.
function parseExpression(expr) {
  const branches = [[]];
  let i = 0;
  while (i < expr.length) {
    const c = expr[i];
    if (c === '"' || c === "'" || c === '`') {
      const { value, end, dynamic } = readString(expr, i);
      if (!dynamic) branches.at(-1).push(value);
      i = end;
      continue;
    }
    if (c === '?' || c === ':') branches.push([]);
    i += 1;
  }
  return branches.map((b) => b.join('').trim()).filter(Boolean);
}

function lineOf(src, index) {
  let line = 1;
  for (let i = 0; i < index; i += 1) {
    if (src[i] === '\n') line += 1;
  }
  return line;
}

// Blanks out // and /* */ comments so commented-out keys are not read. Newlines and
// string literals are kept, so offsets and line numbers match the source.
function stripComments(src) {
  let out = '';
  let i = 0;
  while (i < src.length) {
    const c = src[i];
    if (c === '"' || c === "'" || c === '`') {
      const { end } = readString(src, i);
      out += src.slice(i, end);
      i = end;
    } else if (c === '/' && src[i + 1] === '/') {
      const newline = src.indexOf('\n', i);
      const end = newline === -1 ? src.length : newline;
      out += ' '.repeat(end - i);
      i = end;
    } else if (c === '/' && src[i + 1] === '*') {
      const close = src.indexOf('*/', i + 2);
      const end = close === -1 ? src.length : close + 2;
      out += src.slice(i, end).replace(/[^\n]/g, ' ');
      i = end;
    } else {
      out += c;
      i += 1;
    }
  }
  return out;
}

export function extractToolDescriptions(source) {
  const out = [];
  const code = stripComments(source);
  const re = /\bdescription\s*:/g;
  let match;
  while ((match = re.exec(code))) {
    const start = match.index + match[0].length;
    const end = scanExpression(code, start);
    const texts = parseExpression(code.slice(start, end));
    const line = lineOf(code, match.index);
    for (const text of texts) out.push({ text, line });
  }
  return out;
}
