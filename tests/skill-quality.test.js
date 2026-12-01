'use strict';

const { spawnSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const CLI = path.join(__dirname, '..', 'scripts', 'skill-quality.mjs');

const GOOD = `---
name: good
description: Fix a failing test. Use when a test fails and the cause is unknown.
---
# Good

1. **Reproduce** — run the failing test. Verify: \`npm test\` fails with the same error.
2. **Isolate** — bisect to one file. Verify: \`git diff --stat\` lists one file.
3. **Fix** — change the smallest line. Verify: \`npm test\` passes.
4. **Report** — state the evidence. Verify: the output is quoted.

## Recovery

| Failure | Recovery |
| --- | --- |
| Test passes on rerun | Run it ten times with \`npm test -- --runInBand\` and record the failure rate |
| Cause spans two files | Revert the edit with \`git checkout -- .\` and bisect again |
`;

const BAD = `---
name: bad
description: Does things.
---
# Bad

Do the work and be careful.
`;

function run(root, ...args) {
  return spawnSync(process.execPath, [CLI, '--root', root, '--json', ...args], { encoding: 'utf8' });
}

function makeRoot(skills) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'skill-quality-'));
  for (const [name, text] of Object.entries(skills)) {
    fs.mkdirSync(path.join(root, name));
    fs.writeFileSync(path.join(root, name, 'SKILL.md'), text);
  }
  return root;
}

describe('skill-quality CLI', () => {
  test('scores a structured skill 100 and an unstructured one lower', () => {
    const root = makeRoot({ good: GOOD, bad: BAD });
    const result = run(root);
    expect(result.status).toBe(0);
    const summary = JSON.parse(result.stdout);
    const byName = Object.fromEntries(summary.rows.map(row => [row.skill, row]));
    expect(byName.good.score).toBe(100);
    expect(byName.bad.score).toBeLessThan(80);
    expect(byName.bad.failing.map(f => f.check)).toEqual(expect.arrayContaining([3, 5]));
  });

  test('exits 1 when a threshold is not met and 0 when it is', () => {
    const root = makeRoot({ good: GOOD, bad: BAD });
    expect(run(root, '--min-each', '90').status).toBe(1);
    expect(run(root, '--min-mean', '50').status).toBe(0);
  });

  test('writes a JSON report when --out is given', () => {
    const root = makeRoot({ good: GOOD });
    const out = fs.mkdtempSync(path.join(os.tmpdir(), 'skill-quality-out-'));
    expect(run(root, '--out', out).status).toBe(0);
    expect(JSON.parse(fs.readFileSync(path.join(out, 'skill-quality.json'), 'utf8')).skills).toBe(1);
  });

  test('the shipped runtime skills all have a SKILL.md the scorer can read', () => {
    const result = spawnSync(process.execPath, [CLI, '--json'], { encoding: 'utf8' });
    expect(result.status).toBe(0);
    expect(JSON.parse(result.stdout).skills).toBeGreaterThanOrEqual(48);
  });
});
