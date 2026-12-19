#!/usr/bin/env node
'use strict';

// PreToolUse hook for the Bash tool (registered in .claude/settings.json).
// It stops honest agent mistakes, not a determined bypass: a gh command that
// is not known to be read-only must name apipoj/skills (this repo is a fork,
// so gh can resolve to mattpocock/skills). It does not check git pushes;
// branch protection on main on GitHub stops force pushes and direct writes.
// Exit 2 with a message on stderr blocks the call; exit 0 lets it through.
// Malformed input and internal errors also exit 2 (fail closed).

const path = require('path');

const REPO = 'apipoj/skills';
const MAX_INPUT_BYTES = 1024 * 1024;
const READ_TIMEOUT_MS = 3000;

const REPO_MESSAGE = `add --repo ${REPO} (this repo is a fork of mattpocock/skills)`;
const OTHER_REPO_MESSAGE = `this command names a repository other than ${REPO}; target ${REPO} explicitly (this repo is a fork of mattpocock/skills)`;
const API_MESSAGE = `gh api writes must use an endpoint under repos/${REPO}/, or repos/{owner}/{repo}/ with GH_REPO=${REPO} (this repo is a fork of mattpocock/skills; gh api has no --repo flag)`;
const GRAPHQL_MESSAGE = `a GraphQL mutation or --input payload needs GH_REPO=${REPO} and must not name another owner (this repo is a fork of mattpocock/skills)`;

// gh subcommands known to be read-only or local. Everything else is treated
// as a write and needs an apipoj/skills target. '*' means the whole group.
const READ_ONLY = new Map([
  ['pr', new Set(['view', 'list', 'diff', 'checks', 'status', 'checkout'])],
  ['issue', new Set(['view', 'list', 'status'])],
  ['release', new Set(['view', 'list', 'download', 'verify', 'verify-asset'])],
  ['repo', new Set(['view', 'list', 'clone'])],
  ['run', new Set(['view', 'list', 'watch', 'download'])],
  ['workflow', new Set(['view', 'list'])],
  ['label', new Set(['list'])],
  ['cache', new Set(['list'])],
  ['secret', new Set(['list'])],
  ['variable', new Set(['list', 'get'])],
  ['ruleset', new Set(['list', 'view', 'check'])],
  ['attestation', new Set(['verify', 'download', 'trusted-root', 'inspect'])],
  ['search', '*'], ['status', '*'], ['browse', '*'], ['auth', '*'], ['config', '*'],
  ['alias', '*'], ['completion', '*'], ['help', '*'], ['version', '*'], ['extension', '*'],
  ['gist', '*'], ['gpg-key', '*'], ['ssh-key', '*'], ['org', '*'], ['project', '*'], ['codespace', '*'],
]);

// gh flags that take a value, so the value is never read as a selector or target.
const GH_VALUE_FLAGS = new Set([
  '-b', '--body', '-F', '--body-file', '-t', '--title', '-B', '--base', '-H', '--head',
  '-l', '--label', '-a', '--assignee', '--reviewer', '--milestone', '-p', '--project',
  '-T', '--template', '-q', '--jq', '--json', '-n', '--notes', '--notes-file', '--target',
  '--subject', '--match-head-commit', '--author-email', '--description', '--homepage',
  '--add-label', '--remove-label', '--add-assignee', '--remove-assignee', '--add-reviewer',
  '--remove-reviewer', '--add-project', '--remove-project', '-c', '--comment', '--reason',
  '--state', '-L', '--limit', '-S', '--search', '--hostname', '--env', '--org',
  '--visibility', '--ref', '--workflow', '--branch', '--user', '--commit', '--event',
  '--discussion-category', '--source', '--tag', '--name', '--key', '--app',
]);

// gh commands whose positional argument at this index names a destination repository.
const DESTINATIONS = new Map([['issue transfer', 3], ['repo sync', 2]]);

const SHELLS = new Set(['bash', 'sh', 'zsh', 'dash', 'ksh']);
const WRAPPERS = new Set(['command', 'time', 'nohup', 'exec', 'builtin', 'xargs', 'nice', 'timeout']);
const KEYWORDS = new Set(['if', 'then', 'elif', 'else', 'fi', 'do', 'done', 'while', 'until', '!', '{', '}', 'case', 'esac']);
const ASSIGNMENT = /^[A-Za-z_][A-Za-z0-9_]*=/;

// ---------------------------------------------------------------------------
// Tokenizer: quote-aware split into simple commands. Not a Bash parser; it
// handles the cheap cases (quotes, operators, heredoc bodies, literal $(...)
// and backticks, subshell depth) and leaves the rest documented in AGENTS.md.

function findClose(line, start, open, close) {
  let depth = 1;
  for (let i = start; i < line.length; i++) {
    const c = line[i];
    if (c === '\\') { i++; continue; }
    if (c === "'") { const e = line.indexOf("'", i + 1); if (e === -1) return -1; i = e; continue; }
    if (c === open && open !== close) depth++;
    else if (c === close && --depth === 0) return i;
  }
  return -1;
}

function splitCommands(line) {
  const commands = [];
  const substitutions = [];
  let words = [];
  let word = '';
  let inWord = false;
  let depth = 0;
  let commandDepth = 0;
  const heredocs = [];
  let dropNextWord = false;
  const endWord = () => {
    if (inWord) { if (dropNextWord) dropNextWord = false; else words.push(word); }
    word = ''; inWord = false;
  };
  const endCommand = () => {
    endWord();
    if (words.length) commands.push({ words, depth: commandDepth });
    words = [];
    commandDepth = depth;
  };
  const takeSubstitution = (i, open, close) => {
    const end = findClose(line, i, open, close);
    const stop = end === -1 ? line.length : end;
    substitutions.push(line.slice(i, stop));
    return stop;
  };
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (c === '\\' && i + 1 < line.length) {
      if (line[i + 1] !== '\n') { word += line[i + 1]; inWord = true; }
      i++;
    } else if (c === "'") {
      const end = line.indexOf("'", i + 1);
      const stop = end === -1 ? line.length : end;
      word += line.slice(i + 1, stop); inWord = true; i = stop;
    } else if (c === '"') {
      let j = i + 1;
      while (j < line.length && line[j] !== '"') {
        if (line[j] === '\\' && j + 1 < line.length && '"\\$`'.includes(line[j + 1])) { word += line[j + 1]; j += 2; continue; }
        if (line[j] === '$' && line[j + 1] === '(' && line[j + 2] !== '(') { j = takeSubstitution(j + 2, '(', ')') + 1; word += '$()'; continue; }
        if (line[j] === '`') { j = takeSubstitution(j + 1, '`', '`') + 1; word += '``'; continue; }
        word += line[j]; j++;
      }
      inWord = true; i = j;
    } else if (c === '$' && line[i + 1] === '(' && line[i + 2] !== '(') {
      i = takeSubstitution(i + 2, '(', ')'); word += '$()'; inWord = true;
    } else if (c === '`') {
      i = takeSubstitution(i + 1, '`', '`'); word += '``'; inWord = true;
    } else if (c === '<' && line[i + 1] === '<' && line[i + 2] === '<') {
      // Here-string (<<<): an operator, not a heredoc; its operand is stdin data.
      endWord(); i += 2; dropNextWord = true;
    } else if (c === '<' && line[i + 1] === '<') {
      // Heredoc: remember the delimiter and skip the body at the next newline.
      endWord();
      let j = i + 2;
      if (line[j] === '-') j++;
      while (line[j] === ' ' || line[j] === '\t') j++;
      let delim = '';
      while (j < line.length && !/[\s;&|()<>]/.test(line[j])) delim += line[j++];
      heredocs.push(delim.replace(/['"\\]/g, ''));
      i = j - 1;
    } else if (c === '#' && !inWord) {
      while (i + 1 < line.length && line[i + 1] !== '\n') i++;
    } else if (c === ' ' || c === '\t') {
      endWord();
    } else if (c === '\n') {
      endCommand();
      while (heredocs.length) {
        const delim = heredocs.shift();
        let next = line.indexOf('\n', i + 1);
        while (true) {
          const lineEnd = next === -1 ? line.length : next;
          const body = line.slice(i + 1, lineEnd).replace(/^\t+/, '');
          i = lineEnd;
          if (body === delim || next === -1) break;
          next = line.indexOf('\n', i + 1);
        }
      }
    } else if (c === '(') {
      endCommand(); depth++; commandDepth = depth;
    } else if (c === ')') {
      endCommand(); depth = Math.max(0, depth - 1); commandDepth = depth;
    } else if (';&|'.includes(c)) {
      endCommand();
    } else {
      word += c; inWord = true;
    }
  }
  endCommand();
  return { commands, substitutions };
}

// ---------------------------------------------------------------------------
// Targets

function normalizeRepo(value) {
  return String(value).toLowerCase().trim()
    .replace(/^(https?:\/\/)?(www\.)?github\.com\//, '').replace(/\.git$/, '').replace(/\/+$/, '');
}

function isOurRepo(value) {
  return normalizeRepo(value) === REPO;
}

// owner/repo named by a GitHub URL argument, or null.
function urlRepo(value) {
  const m = /^(?:https?:\/\/)?(?:www\.)?github\.com\/([^/\s]+)\/([^/\s#?]+)/i.exec(value);
  return m ? `${m[1]}/${m[2].replace(/\.git$/, '')}`.toLowerCase() : null;
}

function flagValue(arg, names) {
  // Returns [matched, inlineValue|undefined] for --name, --name=v, -X, -Xv, -X=v.
  for (const name of names) {
    if (arg === name) return [true, undefined];
    if (name.startsWith('--') && arg.startsWith(`${name}=`)) return [true, arg.slice(name.length + 1)];
    if (!name.startsWith('--') && arg.startsWith(name) && arg.length > name.length) {
      const rest = arg.slice(name.length);
      return [true, rest.startsWith('=') ? rest.slice(1) : rest];
    }
  }
  return [false, undefined];
}

// ---------------------------------------------------------------------------
// gh

function checkGh(args, env) {
  const positional = [];
  let repoFlag = null;
  let help = false;
  let afterTerminator = false;
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (afterTerminator || !a.startsWith('-') || a === '-') { positional.push(a); continue; }
    if (a === '--') { afterTerminator = true; continue; }
    if (a === '--help' || a === '-h') { help = true; continue; }
    const [isRepo, inline] = flagValue(a, ['--repo', '-R']);
    if (isRepo) { repoFlag = inline !== undefined ? inline : (args[++i] || ''); continue; }
    const name = a.includes('=') ? a.slice(0, a.indexOf('=')) : a;
    if (GH_VALUE_FLAGS.has(name) && !a.includes('=')) i++;
  }
  const [group, sub] = positional;
  if (group === 'api') return checkGhApi(args.slice(args.indexOf('api') + 1), env);

  const otherUrl = positional.slice(2).map(urlRepo).find(r => r && r !== REPO);
  const readOnly = READ_ONLY.get(group);
  if (help || group === undefined || readOnly === '*' || (readOnly && readOnly.has(sub))) return null;
  // gh repo set-default <repo> changes where later commands go; only allow ours.
  if (group === 'repo' && sub === 'set-default') {
    if (args.includes('--view') || args.includes('-v')) return null;
    return positional[2] && isOurRepo(positional[2]) ? null : OTHER_REPO_MESSAGE;
  }
  if (repoFlag !== null && !isOurRepo(repoFlag)) return OTHER_REPO_MESSAGE;
  if (otherUrl) return OTHER_REPO_MESSAGE;
  if (group === 'repo' && positional[2] && positional[2].includes('/') && !isOurRepo(positional[2])) return OTHER_REPO_MESSAGE;
  // Commands with a separate destination argument: both sides must be ours.
  const destination = DESTINATIONS.get(`${group} ${sub}`);
  if (destination !== undefined && positional[destination] && !isOurRepo(positional[destination])) return OTHER_REPO_MESSAGE;
  if (repoFlag !== null || isOurRepo(env.get('GH_REPO') || '')) return null;
  if (group === 'repo' && positional[2] && isOurRepo(positional[2])) return null;
  return REPO_MESSAGE;
}

function checkGhApi(args, env) {
  const positional = [];
  let method = null;
  let hasFields = false;
  let opaque = false;
  const fieldValues = [];
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (!a.startsWith('-') || a === '-') { positional.push(a); continue; }
    let [hit, value] = flagValue(a, ['--method', '-X']);
    if (hit) { method = (value !== undefined ? value : (args[++i] || '')).toUpperCase(); continue; }
    [hit, value] = flagValue(a, ['--raw-field', '--field', '-f', '-F']);
    if (hit) {
      const v = value !== undefined ? value : (args[++i] || '');
      hasFields = true; fieldValues.push(v);
      if (/^[^=]*=@/.test(v)) opaque = true;
      continue;
    }
    [hit, value] = flagValue(a, ['--input']);
    if (hit) { if (value === undefined) i++; hasFields = true; opaque = true; continue; }
    [hit, value] = flagValue(a, ['--header', '-H', '--jq', '-q', '--template', '-t', '--hostname', '--cache', '--preview', '-p']);
    if (hit && value === undefined) i++;
  }
  const ghRepoOurs = isOurRepo(env.get('GH_REPO') || '');
  const rawEndpoint = (positional[0] || '').replace(/^https?:\/\/[^/]+\//, '').replace(/^\/+/, '').split('?')[0];
  // gh fills {owner}/:owner and {repo}/:repo independently from GH_REPO or the default
  // repository; only GH_REPO=apipoj/skills is known here.
  const placeholders = /\{(owner|repo)\}|(^|\/):(owner|repo)(?=\/|$)/.test(rawEndpoint);
  const [ownerPart, repoPart] = REPO.split('/');
  const endpoint = rawEndpoint
    .replace(/\{owner\}|(?<=^|\/):owner(?=\/|$)/g, ownerPart)
    .replace(/\{repo\}|(?<=^|\/):repo(?=\/|$)/g, repoPart);

  if (endpoint === 'graphql') {
    const text = fieldValues.join('\n');
    // Classify the operation with string literals and comments removed.
    const code = text.replace(/"""[\s\S]*?"""/g, '""').replace(/"(?:\\.|[^"\\])*"/g, '""').replace(/#[^\n]*/g, '');
    const mutation = /\bmutation\b/i.test(code);
    if (!mutation && !opaque) return null;
    if (/mattpocock/i.test(text)) return GRAPHQL_MESSAGE;
    return ghRepoOurs ? null : GRAPHQL_MESSAGE;
  }

  const write = method ? method !== 'GET' && method !== 'HEAD' : hasFields;
  if (!write) return null;
  const m = /^repos\/([^/]+)\/([^/]+)(\/|$)/i.exec(endpoint);
  if (!m) return API_MESSAGE;
  const owner = m[1];
  const name = m[2];
  if (!isOurRepo(`${owner}/${name}`)) return OTHER_REPO_MESSAGE;
  if (placeholders && !ghRepoOurs) return API_MESSAGE;
  return null;
}

// ---------------------------------------------------------------------------

function applyEnvCommand(words, env) {
  // env [-i] [-u NAME] [NAME=value]... command
  let i = 1;
  for (; i < words.length; i++) {
    const w = words[i];
    if (w === '-i' || w === '--ignore-environment' || w === '-') { env.clear(); continue; }
    if (w === '-u' || w === '--unset') { env.delete(words[++i]); continue; }
    if (w.startsWith('--unset=')) { env.delete(w.slice(8)); continue; }
    if (w.startsWith('-u') && w.length > 2) { env.delete(w.slice(2)); continue; }
    if (w.startsWith('-')) continue;
    if (ASSIGNMENT.test(w)) { const at = w.indexOf('='); env.set(w.slice(0, at), w.slice(at + 1)); continue; }
    break;
  }
  return words.slice(i);
}

function unwrap(words, env) {
  let rest = words;
  for (let guard = 0; guard < 16 && rest.length; guard++) {
    const w = rest[0];
    if (KEYWORDS.has(w)) { rest = rest.slice(1); continue; }
    if (ASSIGNMENT.test(w)) { const at = w.indexOf('='); env.set(w.slice(0, at), w.slice(at + 1)); rest = rest.slice(1); continue; }
    if (w === 'env') { rest = applyEnvCommand(rest, env); continue; }
    if (WRAPPERS.has(w)) { let i = 1; while (i < rest.length && rest[i].startsWith('-')) i++; rest = rest.slice(i); continue; }
    break;
  }
  return rest;
}

function programName(word) {
  return path.basename(word).toLowerCase().replace(/\.(exe|cmd|bat)$/, '');
}

function checkCommandLine(line, baseEnv, depth = 0) {
  if (depth > 4) return null;
  const env = new Map(baseEnv);
  const { commands, substitutions } = splitCommands(line);
  for (const inner of substitutions) {
    const problem = checkCommandLine(inner, env, depth + 1);
    if (problem) return problem;
  }
  for (const { words: raw, depth: subshell } of commands) {
    let k = 0;
    while (k < raw.length && KEYWORDS.has(raw[k])) k++;
    const words0 = raw.slice(k);
    const lead = words0[0];
    if (lead === 'export' || lead === 'unset') {
      for (const w of words0.slice(1)) {
        if (w.startsWith('-')) continue;
        if (lead === 'unset') { env.delete(w); continue; }
        // An export inside a subshell does not reach later commands.
        if (ASSIGNMENT.test(w) && subshell === 0) { const at = w.indexOf('='); env.set(w.slice(0, at), w.slice(at + 1)); }
      }
      continue;
    }
    const local = new Map(env);
    const words = unwrap(raw, local);
    if (!words.length) { if (subshell === 0) for (const [k, v] of local) env.set(k, v); continue; }
    const program = programName(words[0]);
    let problem = null;
    if (program === 'gh') problem = checkGh(words.slice(1), local);
    else if (SHELLS.has(program)) {
      const at = words.findIndex((w, k) => k > 0 && /^-[A-Za-z]*c[A-Za-z]*$/.test(w));
      if (at !== -1 && words[at + 1] !== undefined) problem = checkCommandLine(words[at + 1], local, depth + 1);
    } else if (program === 'eval') {
      problem = checkCommandLine(words.slice(1).join(' '), local, depth + 1);
    }
    if (problem) return problem;
  }
  return null;
}

function evaluate(payload, processEnv = process.env) {
  if (payload === null || typeof payload !== 'object' || Array.isArray(payload)) {
    return 'hook input is not a JSON object';
  }
  if (payload.tool_name !== 'Bash') return null;
  const input = payload.tool_input;
  if (input === null || typeof input !== 'object' || typeof input.command !== 'string') {
    return 'Bash hook input has no tool_input.command string';
  }
  const env = new Map();
  if (typeof processEnv.GH_REPO === 'string') env.set('GH_REPO', processEnv.GH_REPO);
  return checkCommandLine(input.command, env);
}

function fail(message) {
  process.stderr.write(`Blocked by .claude/hooks/gh-target.cjs: ${message}\n`);
  process.exit(2);
}

function main() {
  const chunks = [];
  let size = 0;
  const timer = setTimeout(() => fail('timed out reading the hook input'), READ_TIMEOUT_MS);
  process.stdin.on('data', chunk => {
    size += chunk.length;
    if (size > MAX_INPUT_BYTES) fail('hook input is larger than 1 MB');
    chunks.push(chunk);
  });
  process.stdin.on('error', () => fail('could not read the hook input'));
  process.stdin.on('end', () => {
    clearTimeout(timer);
    try {
      let payload;
      try { payload = JSON.parse(Buffer.concat(chunks).toString('utf8')); } catch { fail('could not read the hook input as JSON'); }
      const problem = evaluate(payload);
      if (problem) fail(problem);
      process.exit(0);
    } catch (error) {
      fail(`internal error (${error && error.message ? error.message : 'unknown'})`);
    }
  });
}

if (require.main === module) main();

module.exports = { splitCommands, checkCommandLine, evaluate };
