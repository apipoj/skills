#!/usr/bin/env node
'use strict';

// SessionStart hook (registered in .claude/settings.json).
// Makes this clone's gh default repository apipoj/skills, so a gh command
// without --repo goes to this repo and not to the mattpocock/skills parent.
//
// It writes the same git config that `gh repo set-default apipoj/skills`
// writes (`remote.<name>.gh-resolved = base` on the matching remote, removed
// from the others), without the network call gh makes. It is idempotent,
// works offline, writes only the verified project's local config, and never
// fails the session: every error exits 0. If the effective config still
// selects another remote afterwards, it prints a warning instead of success.

const { execFileSync } = require('child_process');

const REPO = 'apipoj/skills';
const MAX_INPUT_BYTES = 1024 * 1024;

// Environment variables that point git at another config file or repository.
const REDIRECTS = /^GIT_(DIR|WORK_TREE|COMMON_DIR|INDEX_FILE|OBJECT_DIRECTORY|ALTERNATE_OBJECT_DIRECTORIES|NAMESPACE|CEILING_DIRECTORIES|DISCOVERY_ACROSS_FILESYSTEM|CONFIG.*)$/;

function cleanEnv(env = process.env) {
  const out = {};
  for (const [key, value] of Object.entries(env)) if (!REDIRECTS.test(key)) out[key] = value;
  return out;
}

function git(cwd, args) {
  return execFileSync('git', args, { cwd, env: cleanEnv(), encoding: 'utf8', timeout: 3000, stdio: ['ignore', 'pipe', 'ignore'] }).trim();
}

function tryGit(cwd, args) {
  try { return git(cwd, args); } catch { return null; }
}

// owner/repo when the URL's host is exactly github.com, else null.
function githubRepo(url) {
  const text = String(url || '').trim();
  let host;
  let pathname;
  const scp = /^(?:[^@/\s]+@)?([^:/\s]+):(?!\/)(.+)$/.exec(text);
  if (/^[a-z][a-z0-9+.-]*:\/\//i.test(text)) {
    try { const u = new URL(text); host = u.hostname; pathname = u.pathname; } catch { return null; }
  } else if (scp) {
    host = scp[1]; pathname = scp[2];
  } else {
    return null;
  }
  if (host.toLowerCase() !== 'github.com') return null;
  const parts = pathname.replace(/^\/+/, '').replace(/\/+$/, '').replace(/\.git$/i, '').split('/');
  return parts.length === 2 && parts[0] && parts[1] ? `${parts[0]}/${parts[1]}`.toLowerCase() : null;
}

function values(root, key) {
  const out = tryGit(root, ['config', '--local', '--get-all', key]);
  return out ? out.split('\n') : [];
}

const WARNING = `gh may still resolve to mattpocock/skills in this clone; pass --repo ${REPO} on every gh write.`;

// Effective gh-resolved markers per remote, as gh reads them (includes applied).
function effectiveMarkers(root) {
  const out = tryGit(root, ['config', '--get-regexp', '^remote\\..*\\.gh-resolved$']);
  const markers = new Map();
  for (const line of (out || '').split('\n').filter(Boolean)) {
    const m = /^remote\.(.+)\.gh-resolved\s*(.*)$/.exec(line);
    if (m) markers.set(m[1], [...(markers.get(m[1]) || []), m[2]]);
  }
  return markers;
}

function verified(root, target) {
  const markers = effectiveMarkers(root);
  const mine = markers.get(target) || [];
  return mine.length > 0 && mine.every(v => v === 'base') && [...markers.keys()].every(name => name === target);
}

// Returns a one-line note when it changed something or could not finish, null otherwise.
function setDefault(cwd) {
  const root = tryGit(cwd, ['rev-parse', '--show-toplevel']);
  if (!root) return null;
  const names = (tryGit(root, ['remote']) || '').split('\n').filter(Boolean);
  // The effective fetch URL per remote name, as gh sees it (insteadOf applied).
  const remotes = names.map(name => ({ name, repo: githubRepo(tryGit(root, ['remote', 'get-url', name])) }));
  const ours = remotes.filter(r => r.repo === REPO);
  if (!ours.length) return null;
  const target = (ours.find(r => r.name === 'origin') || ours[0]).name;

  const current = remotes.map(r => ({ ...r, values: values(root, `remote.${r.name}.gh-resolved`) }));
  const clean = current.every(r => (r.name === target ? r.values.length === 1 && r.values[0] === 'base' : r.values.length === 0));
  if (clean) return verified(root, target) ? null : WARNING;

  // Install the new selection first; if that fails, the old one stays.
  try {
    git(root, ['config', '--local', '--replace-all', `remote.${target}.gh-resolved`, 'base']);
  } catch { return WARNING; }
  const previous = current.find(r => r.name !== target && r.values.length);
  for (const r of current) {
    if (r.name !== target && r.values.length) tryGit(root, ['config', '--local', '--unset-all', `remote.${r.name}.gh-resolved`]);
  }
  // Report success only when the effective config (includes applied) agrees.
  if (!verified(root, target)) return WARNING;
  const was = previous ? ` (was ${previous.repo || previous.name})` : '';
  return `gh default repository set to ${REPO} via remote "${target}"${was}.`;
}

function main() {
  const chunks = [];
  let size = 0;
  let done = false;
  const finish = () => {
    if (done) return;
    done = true;
    let cwd = process.env.CLAUDE_PROJECT_DIR || process.cwd();
    try {
      const payload = JSON.parse(Buffer.concat(chunks).toString('utf8'));
      if (payload && typeof payload.cwd === 'string' && payload.cwd) cwd = payload.cwd;
    } catch { /* use the project dir */ }
    try {
      const note = setDefault(cwd);
      if (note) process.stdout.write(`${note}\n`);
    } catch { /* never fail the session */ }
    process.exit(0);
  };
  const timer = setTimeout(finish, 2000);
  process.stdin.on('data', chunk => { size += chunk.length; if (size <= MAX_INPUT_BYTES) chunks.push(chunk); });
  process.stdin.on('error', () => { clearTimeout(timer); finish(); });
  process.stdin.on('end', () => { clearTimeout(timer); finish(); });
}

if (require.main === module) main();

module.exports = { setDefault, githubRepo, cleanEnv };
