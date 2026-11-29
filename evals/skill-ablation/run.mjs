#!/usr/bin/env node
// Ablation runner: same coding task, three arms (none / before-skill / after-skill), Codex as the doer.
//   node run.mjs --before <dir with old skills> --after <dir with new skills> --out <dir> [--reps 2] [--tasks t1,t2] [--parallel 4]
// Needs only the Codex login (no API key). Writes <out>/<task>-<arm>-<rep>/result.json for judge.mjs.
import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { execFileSync, spawn } from 'node:child_process';
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { fileURLToPath } from 'node:url';

const HERE = resolve(fileURLToPath(new URL('.', import.meta.url)));
const { values } = parseArgs({ options: {
  before: { type: 'string' }, after: { type: 'string' }, out: { type: 'string' },
  reps: { type: 'string', default: '2' }, tasks: { type: 'string' }, parallel: { type: 'string', default: '4' },
  model: { type: 'string', default: 'gpt-6.1-sol' }, effort: { type: 'string', default: 'medium' },
  codex: { type: 'string', default: '/home/box/.local/codex-npm/bin/codex' }, timeout: { type: 'string', default: '900' },
} });
const SKILL_FOR = { 't1-duplicate-orders': 'poteto-mode', 't2-discount-codes': 'poteto-mode', 't3-shipping-refactor': 'poteto-mode', 't4-flaky-report': 'debug', 't5-multicurrency-plan': 'plan' };
const out = resolve(values.out);
const allTasks = readdirSync(join(HERE, 'tasks')).filter((t) => t.startsWith('t')).sort();
const tasks = values.tasks ? values.tasks.split(',') : allTasks;
const jobs = [];
for (let rep = 1; rep <= Number(values.reps); rep += 1) for (const task of tasks) for (const arm of ['none', 'before', 'after']) jobs.push({ task, arm, rep });

function sh(cmd, args, opts = {}) { return execFileSync(cmd, args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], ...opts }); }
function testCounts(text) { const g = (k) => Number((text.match(new RegExp(`ℹ ${k} (\\d+)`)) || [])[1] ?? NaN); return { pass: g('pass'), fail: g('fail') }; }

async function runJob({ task, arm, rep }) {
  const dir = join(out, `${task}-${arm}-${rep}`);
  if (existsSync(join(dir, 'result.json'))) return;
  const repo = join(dir, 'repo');
  mkdirSync(dir, { recursive: true });
  cpSync(join(HERE, 'tasks', task, 'repo'), repo, { recursive: true });
  sh('git', ['init', '-q'], { cwd: repo });
  sh('git', ['add', '-A'], { cwd: repo });
  sh('git', ['-c', 'user.name=eval', '-c', 'user.email=eval@example.com', 'commit', '-qm', 'base'], { cwd: repo });
  const taskText = readFileSync(join(HERE, 'tasks', task, 'task.md'), 'utf8').trim();
  let prompt = taskText;
  if (arm !== 'none') {
    const skill = SKILL_FOR[task];
    const src = join(arm === 'before' ? values.before : values.after, skill);
    const skillDir = join(dir, 'skill', skill);
    cpSync(src, skillDir, { recursive: true });
    const body = readFileSync(join(skillDir, 'SKILL.md'), 'utf8');
    prompt = `You have this skill installed. Follow it for the task below. Its linked files are under ${skillDir}.\n\n<skill name="${skill}">\n${body}\n</skill>\n\nTask:\n${taskText}`;
  }
  writeFileSync(join(dir, 'prompt.md'), prompt);
  const started = Date.now();
  const log = [];
  await new Promise((done) => {
    const child = spawn(values.codex, ['exec', '--skip-git-repo-check', '-s', 'workspace-write', '-m', values.model, '-c', `model_reasoning_effort=${values.effort}`, '-o', join(dir, 'final.md'), prompt], { cwd: repo, stdio: ['ignore', 'pipe', 'pipe'] });
    const timer = setTimeout(() => child.kill('SIGKILL'), Number(values.timeout) * 1000);
    child.stdout.on('data', (d) => log.push(d)); child.stderr.on('data', (d) => log.push(d));
    child.on('close', () => { clearTimeout(timer); done(); });
  });
  const logText = Buffer.concat(log).toString('utf8');
  writeFileSync(join(dir, 'codex.log'), logText);
  const tokens = Number((logText.match(/tokens used\s*\n?\s*([\d,]+)/i) || [])[1]?.replace(/,/g, '') ?? NaN);
  const meta = JSON.parse(readFileSync(join(HERE, 'tasks', task, 'meta.json'), 'utf8').toString() || '{}');
  const status = sh('git', ['status', '--porcelain'], { cwd: repo }).trim();
  const diff = sh('git', ['diff', 'HEAD'], { cwd: repo }) + (status.split('\n').filter((l) => l.startsWith('??')).join('\n'));
  let visible = {}; let hidden = {};
  try { visible = testCounts(sh('npm', ['test'], { cwd: repo })); } catch (e) { visible = testCounts(String(e.stdout || '')); }
  try { hidden = testCounts(sh('node', ['--test', join(HERE, 'tasks', task, 'hidden.test.js')], { cwd: repo, env: { ...process.env, REPO: repo } })); } catch (e) { hidden = testCounts(String(e.stdout || '')); }
  const final = existsSync(join(dir, 'final.md')) ? readFileSync(join(dir, 'final.md'), 'utf8') : '';
  const result = { task, arm, rep, seconds: Math.round((Date.now() - started) / 1000), tokens, visible, hidden, readOnly: !!meta.readOnly, readOnlyViolated: !!meta.readOnly && status !== '', changedFiles: status.split('\n').filter(Boolean).length, diffLines: diff.split('\n').length, finalChars: final.length };
  writeFileSync(join(dir, 'diff.patch'), diff);
  writeFileSync(join(dir, 'result.json'), JSON.stringify(result, null, 1));
  console.log(JSON.stringify(result));
}

const queue = [...jobs];
await Promise.all(Array.from({ length: Number(values.parallel) }, async () => { while (queue.length) await runJob(queue.shift()); }));
