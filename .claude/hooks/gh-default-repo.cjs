#!/usr/bin/env node
'use strict';

// SessionStart hook (registered in .claude/settings.json).
// Makes this clone's gh default repository apipoj/skills, so a gh command
// without --repo goes to this repo and not to the mattpocock/skills parent.
//
// It writes the same git config that `gh repo set-default apipoj/skills`
// writes (`remote.<name>.gh-resolved = base` on the matching remote, unset on
// the others), but without the network call that gh makes. It is idempotent,
// works offline, and never fails the session: every error exits 0.

const { execFileSync } = require('child_process');

const REPO = 'apipoj/skills';
const MAX_INPUT_BYTES = 1024 * 1024;

function git(cwd, args) {
  return execFileSync('git', args, { cwd, encoding: 'utf8', timeout: 3000, stdio: ['ignore', 'pipe', 'ignore'] }).trim();
}

function tryGit(cwd, args) {
  try { return git(cwd, args); } catch { return null; }
}

function remoteRepo(url) {
  const m = /github\.com[:/]+([^/\s]+)\/([^/\s]+?)(?:\.git)?\/?$/i.exec(url || '');
  return m ? `${m[1]}/${m[2]}`.toLowerCase() : null;
}

// Returns a one-line note when it changed something, null otherwise.
function setDefault(cwd) {
  const listing = tryGit(cwd, ['config', '--get-regexp', '^remote\\..*\\.url$']);
  if (!listing) return null;
  const remotes = listing.split('\n').map(line => {
    const m = /^remote\.(.+)\.url\s+(.*)$/.exec(line);
    return m ? { name: m[1], repo: remoteRepo(m[2]) } : null;
  }).filter(Boolean);
  const ours = remotes.filter(r => r.repo === REPO);
  if (!ours.length) return null;
  const target = (ours.find(r => r.name === 'origin') || ours[0]).name;

  const resolved = remotes.map(r => ({ ...r, value: tryGit(cwd, ['config', '--get', `remote.${r.name}.gh-resolved`]) }));
  const previous = resolved.find(r => r.value === 'base' || (r.value && r.value.includes('/')));
  const clean = resolved.every(r => (r.name === target ? r.value === 'base' : !r.value));
  if (clean) return null;

  for (const r of resolved) {
    if (r.name !== target && r.value) git(cwd, ['config', '--unset', `remote.${r.name}.gh-resolved`]);
  }
  git(cwd, ['config', `remote.${target}.gh-resolved`, 'base']);
  const was = previous && previous.name !== target ? ` (was ${previous.repo || previous.name})` : '';
  return `gh default repository set to ${REPO} via remote "${target}"${was}.`;
}

function main() {
  const chunks = [];
  let size = 0;
  const finish = () => {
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

module.exports = { setDefault, remoteRepo };
