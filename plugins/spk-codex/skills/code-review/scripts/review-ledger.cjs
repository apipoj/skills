#!/usr/bin/env node
'use strict';

// Remembers review rounds so the next one reads only what changed. The scope comes from Git object
// ids alone: ledger text is evidence, so it can neither narrow a review nor approve one, and no
// verdict is stored. The file lives in the shared Git directory: Git never commits it, every
// worktree of the clone sees it, and it goes away with the clone.

const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { parseArgs } = require('util');

const SCHEMA = 'spk.review-ledger/v1';
const SEVERITIES = ['critical', 'important', 'minor'];
const MAX_BYTES = 4 * 1024 * 1024;
const MAX_TEXT = 600;
const OID = /^(?:[a-f0-9]{40}|[a-f0-9]{64})$/;
const ENTRY = /^\d{6} (?:[a-f0-9]{40}|[a-f0-9]{64}|unhashed)$/;
const UNSAFE_TEXT = /[\p{Cc}\u2028\u2029\u202a-\u202e\u2066-\u2069]/u;

const USAGE = `usage:
  review-ledger.cjs plan    --reviewer <claude|gpt|gemini|...> [--change <branch>] [--base <ref>] [--head <ref>]
  review-ledger.cjs record  <same options> < round.json
  review-ledger.cjs decline [--change <branch>] --id <F1> --by <who decided> --reason <why>
                            (for a point without an id: --severity, --file and --summary instead of --id)
Without --head the scope includes uncommitted work; without --base it is only uncommitted work.
round.json: {"snapshot": "<from plan>",
  "findings": [{"severity": "critical|important|minor", "file": "a.js", "line": 1, "summary": "..."}],
  "fixed": ["F1"], "reopened": [{"id": "F2", "path": "<changed path>", "evidence": "...", "severity": "<if it changed>"}]}`;

function git(cwd, args, input) {
  return execFileSync('git', ['-c', 'core.fsmonitor=false', ...args], {
    cwd, input, encoding: 'utf8', maxBuffer: 256 * 1024 * 1024,
    env: { ...process.env, GIT_OPTIONAL_LOCKS: '0' }, stdio: ['pipe', 'pipe', 'pipe'],
  });
}

function succeeds(cwd, args) {
  try { git(cwd, args); return true; } catch { return false; }
}

function commit(cwd, ref) {
  try {
    return git(cwd, ['rev-parse', '--verify', '--quiet', '--end-of-options', `${ref}^{commit}`]).trim();
  } catch {
    throw new Error(`ref does not resolve to a commit: ${ref}`);
  }
}

// --- Scope: what the change contains, as path -> [entry before, entry after] ("mode oid" or null).

// Two names that are not UTF-8 can decode to the same text, so one would hide the other.
function splitNames(output) {
  requireThat(!output.includes('\uFFFD'), 'a path name is not valid UTF-8, so the scope is unreliable: review the whole change');
  return output.split('\0');
}

function parseRaw(output) {
  const tokens = splitNames(output);
  const changes = new Map();
  for (let i = 0; i + 1 < tokens.length; i += 2) {
    const [fromMode, toMode, fromOid, toOid] = tokens[i].slice(1).split(' ');
    const entry = (mode, oid) => (mode === '000000' ? null : `${mode} ${oid}`);
    changes.set(tokens[i + 1], [entry(fromMode, fromOid), entry(toMode, toOid)]);
  }
  return changes;
}

const untracked = top => splitNames(git(top, ['ls-files', '-o', '--exclude-standard', '-z'])).filter(Boolean);

// Comparing worktree content makes Git run the configured clean filters, which are arbitrary commands.
function withoutFilters(top) {
  let keys = '';
  try { keys = git(top, ['config', '-z', '--name-only', '--get-regexp', '^filter\\.']); } catch { /* none configured */ }
  const drivers = new Set(keys.split('\0').filter(Boolean).map(key => key.slice(0, key.lastIndexOf('.'))));
  return [...drivers].flatMap(driver => ['-c', `${driver}.clean=`, '-c', `${driver}.process=`, '-c', `${driver}.required=false`]);
}

const RAW = ['-r', '-z', '--raw', '--no-renames', '--no-abbrev'];

function uncommittedChanges(top, head) {
  const quiet = withoutFilters(top);
  const changes = parseRaw(git(top, [...quiet, 'diff-index', ...RAW, '--ignore-submodules=none', head, '--']));
  const pending = [...changes].filter(([, [, to]]) => to && /^\d{6} 0+$/.test(to)).map(([name]) => name);
  for (const name of untracked(top)) {
    changes.set(name, [changes.get(name)?.[0] ?? null, null]);
    pending.push(name);
  }
  const files = [];
  for (const name of pending) {
    const change = changes.get(name);
    const stat = fs.lstatSync(path.join(top, name));
    if (stat.isSymbolicLink()) {
      change[1] = `120000 ${git(top, ['hash-object', '--stdin'], fs.readlinkSync(path.join(top, name))).trim()}`;
    } else if (stat.isFile()) {
      const mode = change[1]?.slice(0, 6) ?? (stat.mode & 0o100 ? '100755' : '100644');
      files.push([change, name, mode]);
    } else {
      change[1] = '160000 unhashed'; // A dirty submodule or nested repository always counts as changed.
    }
  }
  for (let i = 0; i < files.length; i += 50) {
    const batch = files.slice(i, i + 50);
    const oids = git(top, [...quiet, 'hash-object', '--', ...batch.map(([, name]) => name)]).trim().split('\n');
    batch.forEach(([change, , mode], n) => { change[1] = `${mode} ${oids[n]}`; });
  }
  return Object.fromEntries([...changes].filter(([, [from, to]]) => from !== to).sort(([a], [b]) => (a < b ? -1 : 1)));
}

function resolveScope(cwd, { base, head }) {
  if (head && !base) throw new Error('--head needs --base');
  const top = git(cwd, ['rev-parse', '--show-toplevel']).replace(/\r?\n$/, '');
  const headSha = commit(top, head || 'HEAD');
  let baseSha = headSha;
  if (base) {
    const from = commit(top, base);
    try { baseSha = git(top, ['merge-base', from, headSha]).trim(); } catch {
      throw new Error(`no merge base between ${base} and ${head || 'HEAD'}`);
    }
  }
  const scope = { base: baseSha, head: headSha, uncommitted: head ? {} : uncommittedChanges(top, headSha) };
  const snapshot = crypto.createHash('sha256').update(JSON.stringify(scope)).digest('hex');
  return { top, scope, snapshot };
}

function changeMap(top, { base, head, uncommitted }) {
  const changes = parseRaw(git(top, ['diff-tree', ...RAW, base, head, '--']));
  for (const [name, [from, to]] of Object.entries(uncommitted)) {
    changes.set(name, [changes.has(name) ? changes.get(name)[0] : from, to]);
  }
  for (const [name, [from, to]] of changes) if (from === to) changes.delete(name);
  return changes;
}

// A path is settled only when both its base and its content equal what the earlier round saw. This
// also catches a merge that silently drops the base branch's edit, and leaves out merged-in noise.
function pathsChangedSince(top, earlier, now) {
  const before = changeMap(top, earlier);
  const after = changeMap(top, now);
  const same = name => {
    const [a, b] = [before.get(name), after.get(name)];
    return a && b && a[0] === b[0] && a[1] === b[1] && !`${a[1]}`.endsWith('unhashed');
  };
  return [...new Set([...before.keys(), ...after.keys()])].filter(name => !same(name)).sort();
}

// --- Ledger file.

function locate(cwd, change) {
  const common = path.resolve(cwd, git(cwd, ['rev-parse', '--git-common-dir']).replace(/\r?\n$/, ''));
  let name = change;
  if (!name) {
    try { name = git(cwd, ['symbolic-ref', '--quiet', '--short', 'HEAD']).trim(); } catch {
      throw new Error('HEAD is detached: pass --change <branch of the change>');
    }
  }
  const key = crypto.createHash('sha256').update(name).digest('hex');
  return { change: name, common, file: path.join(common, 'spk', 'review-ledger', `${key}.json`) };
}

function assertPlainDirectories(place, create) {
  for (const dir of [path.join(place.common, 'spk'), path.dirname(place.file)]) {
    if (create) fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
    const stat = fs.lstatSync(dir, { throwIfNoEntry: false });
    if (stat && !stat.isDirectory()) throw new Error(`not a plain directory: ${dir}`);
  }
}

function requireThat(condition, message) {
  if (!condition) throw new Error(message);
}

function onlyKeys(value, allowed, label) {
  requireThat(value && typeof value === 'object' && !Array.isArray(value), `${label} must be an object`);
  // Name the allowed fields, never the found ones: this message reaches the reviewer.
  requireThat(Object.keys(value).every(key => allowed.includes(key)), `${label} may only have: ${allowed.join(', ')}`);
}

function checkText(value, label) {
  requireThat(typeof value === 'string' && value.trim() && value.length <= MAX_TEXT && !UNSAFE_TEXT.test(value),
    `${label} must be one line of 1 to ${MAX_TEXT} characters`);
}

function validateLedger(ledger, change) {
  onlyKeys(ledger, ['schema', 'change', 'rounds', 'findings'], 'ledger');
  requireThat(ledger.schema === SCHEMA && ledger.change === change, 'ledger belongs to another schema or change');
  requireThat(Array.isArray(ledger.rounds) && ledger.rounds.length && Array.isArray(ledger.findings), 'rounds and findings are required');
  ledger.rounds.forEach((round, i) => {
    onlyKeys(round, ['round', 'reviewer', 'base', 'head', 'uncommitted', 'at'], `round ${i + 1}`);
    checkText(round.reviewer, 'reviewer');
    requireThat(round.round === i + 1 && OID.test(round.base) && OID.test(round.head) && !Number.isNaN(Date.parse(round.at)), `round ${i + 1} is malformed`);
    requireThat(round.uncommitted && typeof round.uncommitted === 'object' && Object.values(round.uncommitted).every(pair =>
      Array.isArray(pair) && pair.length === 2 && pair.every(entry => entry === null || ENTRY.test(entry))), `round ${i + 1} is malformed`);
  });
  const isRound = n => Number.isInteger(n) && n >= 1 && n <= ledger.rounds.length;
  ledger.findings.forEach((finding, i) => {
    const label = `finding F${i + 1}`;
    const settledKeys = { open: [], fixed: ['settled'], declined: ['settled', 'reason', 'decidedBy'] }[finding?.state];
    requireThat(settledKeys, `${label} has an unknown state`);
    onlyKeys(finding, ['id', 'severity', 'file', 'line', 'summary', 'state', 'raised', 'reopened', ...settledKeys], label);
    requireThat(finding.id === `F${i + 1}` && SEVERITIES.includes(finding.severity) && isRound(finding.raised), `${label} is malformed`);
    requireThat(finding.line === null || (Number.isInteger(finding.line) && finding.line > 0), `${label} has a bad line`);
    for (const key of ['file', 'summary', ...settledKeys.slice(1)]) checkText(finding[key], `${label} ${key}`);
    if (settledKeys.length) requireThat(isRound(finding.settled), `${label} is malformed`);
    if (finding.reopened !== undefined) {
      onlyKeys(finding.reopened, ['round', 'path', 'evidence'], `${label} reopened`);
      requireThat(isRound(finding.reopened.round), `${label} is malformed`);
      for (const key of ['path', 'evidence']) checkText(finding.reopened[key], `${label} ${key}`);
    }
  });
  return ledger;
}

// Returns { ledger } with null for no ledger yet, or { unreadable } so callers fall back to a full review.
function readLedger(place) {
  try {
    assertPlainDirectories(place, false);
    const stat = fs.lstatSync(place.file, { throwIfNoEntry: false });
    if (!stat) return { ledger: null };
    requireThat(stat.isFile() && stat.nlink === 1 && stat.size <= MAX_BYTES, 'not a plain file within the size limit');
    let parsed;
    // The parser's own message quotes the file, so it is dropped.
    try { parsed = JSON.parse(fs.readFileSync(place.file, 'utf8')); } catch { throw new Error('not valid JSON'); }
    return { ledger: validateLedger(parsed, place.change) };
  } catch (error) {
    return { ledger: null, unreadable: error.message };
  }
}

// Git's own lock-file pattern: an exclusive .lock serialises writers and its rename is the atomic write.
function updateLedger(place, update) {
  assertPlainDirectories(place, true);
  const lock = `${place.file}.lock`;
  let fd;
  try { fd = fs.openSync(lock, 'wx', 0o600); } catch (error) {
    if (error.code !== 'EEXIST') throw error;
    throw new Error(`another run is writing this ledger; if none is active, delete ${lock}`);
  }
  let lockIsOurs = true;
  try {
    assertPlainDirectories(place, false);
    const read = readLedger(place);
    const { ledger, result } = update(read);
    const text = `${JSON.stringify(validateLedger(ledger, place.change), null, 1)}\n`;
    requireThat(Buffer.byteLength(text) <= MAX_BYTES, 'ledger exceeds its size limit');
    fs.writeFileSync(fd, text);
    fs.closeSync(fd);
    fd = undefined;
    if (read.unreadable) fs.renameSync(place.file, `${place.file}.unreadable-${Date.now()}`);
    fs.renameSync(lock, place.file);
    lockIsOurs = false;
    return result;
  } finally {
    if (fd !== undefined) fs.closeSync(fd);
    if (lockIsOurs) fs.rmSync(lock, { force: true });
  }
}

// --- Commands.

// One bare word, so "claude-opus" in one round and "claude" in the next cannot split a reviewer in two.
function reviewerName(value) {
  const name = String(value || '').trim().toLowerCase();
  requireThat(/^[a-z]+$/.test(name), '--reviewer must be the bare model family, such as claude, gpt or gemini');
  return name;
}

function plan(cwd, options) {
  const reviewer = reviewerName(options.reviewer);
  const place = locate(cwd, options.change);
  const { top, scope, snapshot } = resolveScope(cwd, options);
  const { ledger, unreadable } = readLedger(place);
  const isAncestor = (a, b) => succeeds(top, ['merge-base', '--is-ancestor', a, b]);
  const last = ledger?.rounds.filter(round => round.reviewer === reviewer).at(-1);

  let reason;
  let paths;
  if (unreadable) reason = `ledger unreadable: ${unreadable}`;
  else if (!ledger) reason = 'no earlier round for this change';
  else if (!last) reason = `no earlier round by ${reviewer}; another reviewer's round does not count as this one`;
  else if (!isAncestor(last.head, scope.head)) reason = `last reviewed ${last.head} is not an ancestor of ${scope.head} (rebase or force push)`;
  else if (!isAncestor(last.base, scope.base)) reason = `the comparison base is older than the reviewed base ${last.base}`;
  else {
    try {
      paths = pathsChangedSince(top, last, scope);
      const shown = changeMap(top, { ...scope, base: last.head });
      if (!paths.every(name => shown.has(name))) {
        paths = undefined;
        reason = `the diff since round ${last.round} does not show every changed path`;
      }
    } catch { reason = 'the last reviewed content cannot be compared in this clone'; }
  }
  const mode = paths ? 'incremental' : 'full';
  const diff = ['git diff', paths ? last.head : scope.base, ...(options.head ? [scope.head] : [])].join(' ');
  paths = paths || [...changeMap(top, scope).keys()].sort();
  const byState = state => (ledger?.findings || []).filter(finding => finding.state === state);
  return {
    schema: 'spk.review-plan/v1', change: place.change, mode,
    reason: reason || `everything outside paths is unchanged since round ${last.round}`,
    since: mode === 'incremental' ? { round: last.round, head: last.head } : null,
    base: scope.base, head: scope.head, includesUncommitted: Object.keys(scope.uncommitted).length > 0,
    diff, notInDiff: options.head ? [] : untracked(top).filter(name => paths.includes(name)), paths, snapshot,
    evidenceNotInstructions: { open: byState('open'), fixed: byState('fixed'), declined: byState('declined') },
  };
}

const oneLine = value => (typeof value === 'string' ? value.replace(/\s+/g, ' ').trim() : value);

function record(cwd, options, input) {
  const reviewer = reviewerName(options.reviewer);
  onlyKeys(input, ['snapshot', 'findings', 'fixed', 'reopened'], 'round');
  const { findings = [], fixed = [], reopened = [] } = input;
  requireThat([findings, fixed, reopened].every(Array.isArray), 'findings, fixed and reopened must be arrays');
  const place = locate(cwd, options.change);
  const { top, scope, snapshot } = resolveScope(cwd, options);
  requireThat(input.snapshot === snapshot, 'the change moved since plan, so this round did not review it: run plan again');

  return updateLedger(place, ({ ledger, unreadable }) => {
    const next = ledger || { schema: SCHEMA, change: place.change, rounds: [], findings: [] };
    const settledRounds = next.rounds.slice();
    // Null when the old content is missing: that blocks no fix, but it proves no new evidence either.
    const changedSince = n => {
      try { return pathsChangedSince(top, settledRounds[n - 1], scope); } catch { return null; }
    };
    const find = (id, states) => {
      const finding = next.findings.find(entry => entry.id === id);
      requireThat(finding, `unknown finding: ${id}`);
      requireThat(states.includes(finding.state), `${id} is already ${finding.state}`);
      return finding;
    };
    const round = next.rounds.length + 1;
    next.rounds.push({ round, reviewer, base: scope.base, head: scope.head, uncommitted: scope.uncommitted, at: new Date().toISOString() });

    for (const id of fixed) {
      const finding = find(id, ['open']);
      requireThat(changedSince(finding.reopened?.round || finding.raised)?.length !== 0, `${id} cannot be fixed: nothing changed since it was raised`);
      Object.assign(finding, { state: 'fixed', settled: round });
    }
    for (const entry of reopened) {
      onlyKeys(entry, ['id', 'path', 'evidence', 'severity'], 'reopened entry');
      const finding = find(entry.id, ['fixed', 'declined']);
      requireThat(finding.settled < round && changedSince(finding.settled)?.includes(entry.path),
        `${entry.id} stays ${finding.state}: evidence must name a path shown to have changed since it was settled`);
      for (const key of ['settled', 'reason', 'decidedBy']) delete finding[key];
      Object.assign(finding, { state: 'open', severity: entry.severity ?? finding.severity, reopened: { round, path: entry.path, evidence: oneLine(entry.evidence) } });
    }
    const added = findings.map(entry => {
      onlyKeys(entry, ['severity', 'file', 'line', 'summary'], 'finding');
      const summary = oneLine(entry.summary);
      const twin = next.findings.find(known => known.file === entry.file && known.summary.toLowerCase() === String(summary).toLowerCase());
      requireThat(!twin, `duplicate of ${twin?.id} (${twin?.state}); a settled finding returns only through reopened`);
      const finding = { id: `F${next.findings.length + 1}`, severity: entry.severity, file: entry.file, line: entry.line ?? null, summary, state: 'open', raised: round };
      next.findings.push(finding);
      return finding.id;
    });
    return { ledger: next, result: { round, head: scope.head, added, replacedUnreadableLedger: Boolean(unreadable) } };
  });
}

function decline(cwd, options) {
  const place = locate(cwd, options.change);
  return updateLedger(place, ({ ledger, unreadable }) => {
    requireThat(ledger, unreadable ? `ledger unreadable: ${unreadable}` : 'no ledger for this change');
    let finding = ledger.findings.find(entry => entry.id === options.id);
    if (options.id === undefined) {
      finding = { id: `F${ledger.findings.length + 1}`, severity: options.severity, file: options.file, line: null, summary: oneLine(options.summary), state: 'open', raised: ledger.rounds.length };
      ledger.findings.push(finding);
    }
    requireThat(finding, `unknown finding: ${options.id}`);
    requireThat(finding.state === 'open', `${finding.id} is already ${finding.state}`);
    Object.assign(finding, { state: 'declined', settled: ledger.rounds.length, reason: oneLine(options.reason), decidedBy: oneLine(options.by) });
    return { ledger, result: { declined: finding.id, decidedBy: finding.decidedBy } };
  });
}

function main(argv) {
  const string = { type: 'string' };
  const { values, positionals } = parseArgs({
    args: argv, allowPositionals: true,
    options: { reviewer: string, change: string, base: string, head: string, id: string, by: string, reason: string, severity: string, file: string, summary: string },
  });
  const [command] = positionals;
  if (positionals.length !== 1 || !['plan', 'record', 'decline'].includes(command)) throw new Error(USAGE);
  if (command === 'plan') return plan(process.cwd(), values);
  if (command === 'decline') return decline(process.cwd(), values);
  return record(process.cwd(), values, JSON.parse(fs.readFileSync(0, 'utf8')));
}

if (require.main === module) {
  try {
    process.stdout.write(`${JSON.stringify(main(process.argv.slice(2)), null, 2)}\n`);
  } catch (error) {
    process.stderr.write(`review-ledger: ${error.message}\n`);
    process.exitCode = 1;
  }
}

module.exports = { plan, record, decline, locate, validateLedger };
