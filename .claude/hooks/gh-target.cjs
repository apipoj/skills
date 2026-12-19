#!/usr/bin/env node
'use strict';

// PreToolUse hook for the Bash tool (registered in .claude/settings.json).
// Reads the hook JSON on stdin and exits 2 with a message on stderr when a
// command would write to GitHub without naming apipoj/skills (this repo is a
// fork, so gh defaults to mattpocock/skills), or would force-push main/master.
// Exit 0 lets every other command through untouched.

const path = require('path');
const { execFileSync } = require('child_process');

const REPO = 'apipoj/skills';
const PROTECTED = new Set(['main', 'master']);
const REPO_MESSAGE = `add --repo ${REPO} (this repo is a fork of mattpocock/skills)`;
const API_MESSAGE = `add GH_REPO=${REPO} before the command or name repos/${REPO} in the endpoint (this repo is a fork of mattpocock/skills; gh api has no --repo flag)`;
const FORCE_MESSAGE = 'force push to main/master is blocked: push your own branch and open a pull request (gh pr create --repo apipoj/skills --base main)';

// gh <group> <subcommand> pairs that write to GitHub. Anything else is read-only or local.
const GH_WRITES = {
  pr: ['create', 'merge', 'comment', 'edit', 'close', 'reopen', 'review', 'ready', 'lock', 'unlock', 'update-branch'],
  issue: ['create', 'comment', 'edit', 'close', 'reopen', 'delete', 'transfer', 'lock', 'unlock', 'pin', 'unpin', 'develop'],
  release: ['create', 'edit', 'delete', 'upload', 'delete-asset'],
  repo: ['edit', 'delete', 'rename', 'archive', 'unarchive', 'sync'],
  label: ['create', 'edit', 'delete', 'clone'],
  workflow: ['run', 'enable', 'disable'],
  run: ['rerun', 'cancel', 'delete'],
};
const WRITE_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);
const SHELLS = new Set(['bash', 'sh', 'zsh', 'dash']);
const WRAPPERS = new Set(['command', 'time', 'nohup', 'exec', 'builtin']);
const ASSIGNMENT = /^[A-Za-z_][A-Za-z0-9_]*=/;

// Split a shell command line into simple commands (arrays of words), honouring
// quotes and backslashes and splitting on ; & | && || ( ) and newlines.
function splitCommands(line) {
  const commands = [];
  let words = [];
  let word = '';
  let inWord = false;
  const endWord = () => { if (inWord) words.push(word); word = ''; inWord = false; };
  const endCommand = () => { endWord(); if (words.length) commands.push(words); words = []; };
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
        word += line[j]; j++;
      }
      inWord = true; i = j;
    } else if (c === '#' && !inWord) {
      while (i + 1 < line.length && line[i + 1] !== '\n') i++;
    } else if (c === ' ' || c === '\t') {
      endWord();
    } else if (';&|()\n'.includes(c)) {
      endCommand();
    } else {
      word += c; inWord = true;
    }
  }
  endCommand();
  return commands;
}

function targetsRepo(value) {
  const v = String(value).toLowerCase().replace(/\.git$/, '').replace(/\/+$/, '');
  return v === REPO || v === `github.com/${REPO}` || v === `https://github.com/${REPO}`;
}

function urlTargetsRepo(value) {
  return new RegExp(`^(https?://)?github\\.com/${REPO}(/|$)`, 'i').test(value);
}

// Peel env assignments and wrappers (env, command, time, ...) off the front.
function unwrap(words, env) {
  let i = 0;
  while (i < words.length) {
    const w = words[i];
    if (ASSIGNMENT.test(w)) { const at = w.indexOf('='); env[w.slice(0, at)] = w.slice(at + 1); i++; continue; }
    if (w === 'env') { i++; while (i < words.length && words[i].startsWith('-')) i++; continue; }
    if (WRAPPERS.has(w)) { i++; while (i < words.length && words[i].startsWith('-')) i++; continue; }
    break;
  }
  return words.slice(i);
}

function programName(word) {
  return path.basename(word).toLowerCase().replace(/\.(exe|cmd|bat)$/, '');
}

function checkGh(args, env) {
  const positional = [];
  let repoFlag = null;
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === '--repo' || a === '-R') { repoFlag = args[i + 1] || ''; i++; continue; }
    if (a.startsWith('--repo=')) { repoFlag = a.slice(7); continue; }
    if (a.startsWith('-R') && a.length > 2) { repoFlag = a.slice(2); continue; }
    if (!a.startsWith('-')) positional.push(a);
  }
  const [group, sub] = positional;
  const ghRepoOk = targetsRepo(env.GH_REPO || '');

  if (group === 'api') return checkGhApi(args, ghRepoOk);

  const writes = GH_WRITES[group];
  if (!writes || !writes.includes(sub)) return null;
  if (repoFlag !== null) return targetsRepo(repoFlag) ? null : REPO_MESSAGE;
  if (ghRepoOk) return null;
  // An explicit URL or owner/repo argument names the target without --repo.
  if (positional.slice(2).some(p => urlTargetsRepo(p) || (group === 'repo' && targetsRepo(p)))) return null;
  return REPO_MESSAGE;
}

function checkGhApi(args, ghRepoOk) {
  const positional = [];
  let method = null;
  let hasFields = false;
  let mutation = false;
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === '-X' || a === '--method') { method = (args[i + 1] || '').toUpperCase(); i++; continue; }
    if (a.startsWith('--method=')) { method = a.slice(9).toUpperCase(); continue; }
    if (/^-X[A-Za-z]+$/.test(a)) { method = a.slice(2).toUpperCase(); continue; }
    if (['-f', '-F', '--field', '--raw-field', '--input'].includes(a)) {
      hasFields = true;
      if (/^\s*mutation\b/i.test((args[i + 1] || '').replace(/^query=/, ''))) mutation = true;
      i++; continue;
    }
    if (/^--(field|raw-field|input)=/.test(a)) { hasFields = true; continue; }
    if (['-H', '--header', '-q', '--jq', '-t', '--template', '--hostname', '--cache', '-p', '--preview'].includes(a)) { i++; continue; }
    if (!a.startsWith('-')) positional.push(a);
  }
  positional.shift(); // the word `api` itself
  const endpoint = positional[0] || '';
  // gh api sends POST once fields are added; a GraphQL query is a read unless it is a mutation.
  const isGraphql = endpoint === 'graphql';
  const write = method ? WRITE_METHODS.has(method) && !(isGraphql && !mutation)
    : hasFields && (isGraphql ? mutation : true);
  if (!write) return null;
  if (ghRepoOk) return null;
  if (new RegExp(`(^|/)repos/${REPO}(/|$)`, 'i').test(endpoint)) return null;
  return API_MESSAGE;
}

function currentBranch(cwd) {
  try {
    return execFileSync('git', ['rev-parse', '--abbrev-ref', 'HEAD'], { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch { return null; }
}

function checkGitPush(args, cwd) {
  let i = 0;
  // git global options before the subcommand.
  while (i < args.length && args[i].startsWith('-')) {
    if (args[i] === '-C') { cwd = path.resolve(cwd, args[i + 1] || '.'); i += 2; continue; }
    if (args[i] === '-c' || args[i] === '--git-dir' || args[i] === '--work-tree' || args[i] === '--namespace') { i += 2; continue; }
    i++;
  }
  if (args[i] !== 'push') return null;
  const rest = args.slice(i + 1);
  let force = false;
  let everything = false;
  const positional = [];
  for (let j = 0; j < rest.length; j++) {
    const a = rest[j];
    if (a === '--force' || a === '--force-with-lease' || a.startsWith('--force-with-lease=')) { force = true; continue; }
    if (a === '--all' || a === '--mirror' || a === '--branches') { everything = true; continue; }
    if (/^-[A-Za-z]+$/.test(a)) {
      if (a.includes('f')) force = true;
      if (a.includes('o')) j++; // -o <push-option> takes a value
      continue;
    }
    if (a === '--repo' || a === '--receive-pack' || a === '--exec' || a === '--push-option') { j++; continue; }
    if (a.startsWith('-')) continue;
    positional.push(a);
  }
  const refspecs = positional.slice(1);
  if (refspecs.some(r => r.startsWith('+'))) force = true;
  if (!force) return null;
  if (everything) return FORCE_MESSAGE;
  const targets = refspecs.length ? refspecs : ['HEAD'];
  for (const spec of targets) {
    let dst = spec.replace(/^\+/, '');
    if (dst.includes(':')) dst = dst.slice(dst.indexOf(':') + 1);
    dst = dst.replace(/^refs\/heads\//, '');
    if (dst === 'HEAD' || dst === '@') dst = currentBranch(cwd) || 'HEAD';
    // An unresolvable HEAD could be main, so it is treated as protected.
    if (PROTECTED.has(dst) || dst === 'HEAD') return FORCE_MESSAGE;
  }
  return null;
}

function checkCommandLine(line, cwd, baseEnv, depth = 0) {
  const env = { ...baseEnv };
  for (const raw of splitCommands(line)) {
    // `export GH_REPO=...` and bare assignments carry over to later commands.
    if (raw[0] === 'export') { for (const w of raw.slice(1)) if (ASSIGNMENT.test(w)) { const at = w.indexOf('='); env[w.slice(0, at)] = w.slice(at + 1); } continue; }
    const local = { ...env };
    const words = unwrap(raw, local);
    if (!words.length) { Object.assign(env, local); continue; }
    const program = programName(words[0]);
    let problem = null;
    if (program === 'gh') problem = checkGh(words.slice(1), local);
    else if (program === 'git') problem = checkGitPush(words.slice(1), cwd);
    else if (depth < 3 && SHELLS.has(program)) {
      const at = words.indexOf('-c');
      if (at !== -1 && words[at + 1]) problem = checkCommandLine(words[at + 1], cwd, local, depth + 1);
    } else if (depth < 3 && program === 'eval') {
      problem = checkCommandLine(words.slice(1).join(' '), cwd, local, depth + 1);
    }
    if (problem) return problem;
  }
  return null;
}

function main() {
  let input = '';
  process.stdin.setEncoding('utf8');
  process.stdin.on('data', chunk => { input += chunk; });
  process.stdin.on('end', () => {
    let payload;
    try { payload = JSON.parse(input); } catch {
      process.stderr.write('gh-target hook: could not read the hook input as JSON\n');
      process.exit(2);
    }
    const command = payload && payload.tool_input && payload.tool_input.command;
    if (payload.tool_name !== 'Bash' || typeof command !== 'string') process.exit(0);
    const cwd = typeof payload.cwd === 'string' && payload.cwd ? payload.cwd : process.cwd();
    const problem = checkCommandLine(command, cwd, { GH_REPO: process.env.GH_REPO });
    if (problem) {
      process.stderr.write(`Blocked by .claude/hooks/gh-target.cjs: ${problem}\n`);
      process.exit(2);
    }
    process.exit(0);
  });
}

if (require.main === module) main();

module.exports = { splitCommands, checkCommandLine };
