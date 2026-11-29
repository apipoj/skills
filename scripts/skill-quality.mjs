#!/usr/bin/env node
// Scores every runtime SKILL.md (default: plugins/spk/skills) against the Uber skills rubric:
// numbered steps with a verifying command, error-recovery table, description <= 100 tokens,
// body < 500 lines, references that resolve. Advisory by default; gates only when asked.
//   node scripts/skill-quality.mjs [--root <dir>] [--out <dir>] [--min-mean N] [--min-each N] [--json]
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { fileURLToPath } from 'node:url';
import { lintMarkdown } from './skill-quality/checks.mjs';

const REPO = resolve(fileURLToPath(new URL('.', import.meta.url)), '..');
const { values } = parseArgs({
  options: {
    root: { type: 'string', default: join(REPO, 'plugins/spk/skills') },
    out: { type: 'string' },
    'min-mean': { type: 'string' },
    'min-each': { type: 'string' },
    json: { type: 'boolean', default: false },
  },
});

function collect(dir) {
  const found = [];
  for (const entry of readdirSync(dir).sort()) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) found.push(...collect(full));
    else if (entry === 'SKILL.md') found.push(full);
  }
  return found;
}

const root = resolve(values.root);
const pluginRoot = resolve(root, '..');
const rows = collect(root).map((file) => {
  const dir = resolve(file, '..');
  // Skills reference plugin-root files (scripts/, templates/); resolve those as well as skill-relative ones.
  const exists = (p) => existsSync(p) || existsSync(join(pluginRoot, relative(dir, p)));
  const result = lintMarkdown({ text: readFileSync(file, 'utf8'), file, kind: 'skill', exists });
  return {
    skill: relative(root, dir),
    score: result.score,
    failing: result.checks.filter((c) => c.status === 'fail').map((c) => ({ check: c.num, reason: c.reason })),
  };
});

const mean = rows.reduce((sum, r) => sum + r.score, 0) / (rows.length || 1);
const summary = { skills: rows.length, mean: Number(mean.toFixed(1)), perfect: rows.filter((r) => r.score === 100).length, rows };
if (values.out) {
  mkdirSync(values.out, { recursive: true });
  writeFileSync(join(values.out, 'skill-quality.json'), `${JSON.stringify(summary, null, 2)}\n`);
}
if (values.json) {
  process.stdout.write(`${JSON.stringify(summary, null, 2)}\n`);
} else {
  for (const r of [...rows].sort((a, b) => a.score - b.score)) {
    const why = r.failing.map((f) => `#${f.check}`).join(' ');
    process.stdout.write(`${String(r.score).padStart(3)}  ${r.skill}${why ? `  fails ${why}` : ''}\n`);
  }
  process.stdout.write(`skills=${summary.skills} mean=${summary.mean} perfect=${summary.perfect}\n`);
}
const minMean = values['min-mean'] === undefined ? null : Number(values['min-mean']);
const minEach = values['min-each'] === undefined ? null : Number(values['min-each']);
const lowest = Math.min(...rows.map((r) => r.score));
if ((minMean !== null && mean < minMean) || (minEach !== null && lowest < minEach)) {
  process.stderr.write(`skill quality below threshold (mean ${summary.mean} < ${minMean}, or lowest ${lowest} < ${minEach})\n`);
  process.exit(1);
}
