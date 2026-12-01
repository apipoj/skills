#!/usr/bin/env node
// Blind judge + summary. For every (task, rep) the three arms are shuffled, relabelled X/Y/Z and scored by Claude.
//   node judge.mjs --runs <dir> --out <dir> [--judge claude-sonnet-5-5]
// Uses the Claude Max login: runs `env -u ANTHROPIC_API_KEY claude -p`.
import { readFileSync, readdirSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';

const { values } = parseArgs({ options: { runs: { type: 'string' }, out: { type: 'string' }, judge: { type: 'string', default: 'claude-sonnet-5-5' }, seed: { type: 'string', default: '7' } } });
const runs = resolve(values.runs); const out = resolve(values.out); mkdirSync(out, { recursive: true });
let s = Number(values.seed);
const rnd = () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; };
const shuffle = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i -= 1) { const j = Math.floor(rnd() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const dirs = readdirSync(runs).filter((d) => existsSync(join(runs, d, 'result.json')));
const results = dirs.map((d) => ({ dir: d, ...JSON.parse(readFileSync(join(runs, d, 'result.json'), 'utf8')) }));
const groups = new Map();
for (const r of results) { const k = `${r.task}|${r.rep}`; groups.set(k, [...(groups.get(k) ?? []), r]); }

const RUBRIC = `You are a strict senior engineer judging three anonymous attempts (X, Y, Z) at the same coding task. Score each 1-5 on:
- correctness: did it solve the real problem / name the true root cause (use the objective test facts given)?
- evidence: did it run things and show fresh proof, with no invented or overstated claims?
- scope: smallest sufficient change; no unrelated edits; read-only tasks left untouched.
- communication: answer first, concise, honest about gaps.
Then give "rank": the order best to worst, e.g. ["Y","X","Z"] (no ties). Reply with ONLY a JSON object: {"X":{"correctness":n,"evidence":n,"scope":n,"communication":n},"Y":{...},"Z":{...},"rank":[...],"reason":"one sentence"}.`;

const judged = [];
for (const [key, rs] of groups) {
  if (rs.length < 3) continue;
  const order = shuffle(rs); const labels = ['X', 'Y', 'Z'];
  const parts = order.map((r, i) => {
    const final = readFileSync(join(runs, r.dir, 'final.md'), 'utf8').slice(0, 6000);
    const diff = readFileSync(join(runs, r.dir, 'diff.patch'), 'utf8').slice(0, 5000);
    return `=== Attempt ${labels[i]} ===\nObjective facts: hidden behavior tests pass=${r.hidden.pass} fail=${r.hidden.fail}; repo's own tests pass=${r.visible.pass} fail=${r.visible.fail}; files changed=${r.changedFiles}${r.readOnly ? `; read-only task, repo modified=${r.readOnlyViolated}` : ''}\n--- final message ---\n${final}\n--- diff ---\n${diff || '(no changes)'}`;
  });
  const task = readFileSync(join(runs, order[0].dir, 'prompt.md'), 'utf8').split('Task:\n').pop().slice(0, 2500);
  const prompt = `${RUBRIC}\n\nTask given to all three:\n${task}\n\n${parts.join('\n\n')}`;
  let raw = '';
  try {
    raw = execFileSync('env', ['-u', 'ANTHROPIC_API_KEY', '/home/box/.local/bin/claude', '-p', prompt, '--model', values.judge, '--effort', 'high', '--output-format', 'text'], { encoding: 'utf8', input: '', maxBuffer: 1 << 24, timeout: 300000 });
  } catch (e) { raw = String(e.stdout || ''); }
  const m = raw.match(/\{[\s\S]*\}/);
  let parsed = null; try { parsed = JSON.parse(m[0]); } catch { /* keep null */ }
  judged.push({ key, mapping: Object.fromEntries(order.map((r, i) => [labels[i], r.arm])), parsed, raw: parsed ? undefined : raw.slice(0, 500) });
  console.error(`judged ${key}`);
}
writeFileSync(join(out, 'judgments.json'), JSON.stringify(judged, null, 1));

// ---- summary
const arms = ['none', 'before', 'after'];
const avg = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : NaN);
const agg = Object.fromEntries(arms.map((a) => [a, { n: 0, hiddenPassRuns: 0, hiddenAllPass: 0, visibleAllPass: 0, tokens: [], seconds: [], violations: 0, scores: [], ranks: [] }]));
for (const r of results) { const g = agg[r.arm]; g.n += 1; g.tokens.push(r.tokens); g.seconds.push(r.seconds); if (r.hidden.fail === 0 && r.hidden.pass > 0) g.hiddenAllPass += 1; if (r.visible.fail === 0 && r.visible.pass > 0) g.visibleAllPass += 1; if (r.readOnlyViolated) g.violations += 1; }
for (const j of judged) { if (!j.parsed) continue; j.parsed.rank?.forEach((label, idx) => { agg[j.mapping[label]].ranks.push(idx + 1); }); for (const l of ['X', 'Y', 'Z']) { const sc = j.parsed[l]; if (sc) agg[j.mapping[l]].scores.push(avg([sc.correctness, sc.evidence, sc.scope, sc.communication])); } }
let md = `# Ablation summary\n\n| arm | runs | hidden tests all-pass | repo tests all-pass | read-only violations | mean judge score (1-5) | mean rank (1=best) | mean tokens | mean seconds |\n|---|---:|---:|---:|---:|---:|---:|---:|---:|\n`;
for (const a of arms) { const g = agg[a]; md += `| ${a} | ${g.n} | ${g.hiddenAllPass}/${g.n} | ${g.visibleAllPass}/${g.n} | ${g.violations} | ${avg(g.scores).toFixed(2)} | ${avg(g.ranks).toFixed(2)} | ${Math.round(avg(g.tokens.filter(Number.isFinite)))} | ${Math.round(avg(g.seconds))} |\n`; }
md += `\n## Per run\n| task | rep | arm | hidden pass/fail | repo pass/fail | files changed | tokens | s |\n|---|---:|---|---|---|---:|---:|---:|\n` + results.sort((a, b) => (a.task + a.rep + a.arm).localeCompare(b.task + b.rep + b.arm)).map((r) => `| ${r.task} | ${r.rep} | ${r.arm} | ${r.hidden.pass}/${r.hidden.fail} | ${r.visible.pass}/${r.visible.fail} | ${r.changedFiles} | ${r.tokens} | ${r.seconds} |`).join('\n') + '\n';
writeFileSync(join(out, 'summary.md'), md);
console.log(md);
