// implement-spec with commits ruled out (keep-local request or a no-commit repository rule):
// tickets run one at a time in dependency order in a single worktree, each is recorded with the
// patchDigest of the complete task-only patch, and nothing is ever committed. This drives the real
// task-graph helper and the patch commands from the shared opening-a-pr playbook on a scratch repo.
const childProcess = require('child_process');
const crypto = require('crypto');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { analyzeTaskGraph } = require('../locales/en/skills/engineering/implement-spec/scripts/task-graph.cjs');

const PLAYBOOK = fs.readFileSync(
  path.join(__dirname, '..', 'plugins', 'spk', 'skills', 'implement-spec', 'playbooks', 'opening-a-pr.md'),
  'utf8',
);

// An isolated global config: os.devNull is not a readable config path on Windows, and
// autocrlf must stay off so the applied patch reproduces the tree byte for byte.
const GIT_GLOBAL = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'implement-spec-gitconfig-')), 'config');
fs.writeFileSync(GIT_GLOBAL, '[core]\n\tautocrlf = false\n');
afterAll(() => fs.rmSync(path.dirname(GIT_GLOBAL), { recursive: true, force: true }));

function git(cwd, args, input) {
  return childProcess.execFileSync('git', args, {
    cwd,
    input,
    encoding: 'utf8',
    env: {
      ...process.env,
      GIT_AUTHOR_NAME: 'Fixture', GIT_AUTHOR_EMAIL: 'fixture@example.invalid',
      GIT_COMMITTER_NAME: 'Fixture', GIT_COMMITTER_EMAIL: 'fixture@example.invalid',
      GIT_CONFIG_NOSYSTEM: '1', GIT_CONFIG_GLOBAL: GIT_GLOBAL,
    },
  });
}

function write(root, file, text) {
  fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
  fs.writeFileSync(path.join(root, file), text);
}

// The playbook's kept-local result: mark new task files intent-to-add, then diff against the base.
function completePatch(cwd, baseSha, taskPaths) {
  const untracked = git(cwd, ['ls-files', '--others', '--exclude-standard', '--', ...taskPaths])
    .split('\n').filter(Boolean);
  if (untracked.length) git(cwd, ['add', '-N', '--', ...untracked]);
  return git(cwd, ['diff', '--binary', baseSha, '--', ...taskPaths]);
}

const digest = text => crypto.createHash('sha256').update(text).digest('hex');
const ticket = (id, dependencies = [], extra = {}) => ({ id, dependencies, status: 'pending', acceptanceReady: true, ...extra });

describe('implement-spec with commits ruled out', () => {
  let root;
  let baseSha;

  beforeEach(() => {
    root = fs.mkdtempSync(path.join(os.tmpdir(), 'implement-spec-no-commit-'));
    git(root, ['init', '-q', '-b', 'main']);
    write(root, 'src/price.js', 'exports.applyDiscount = (price, percent) => price / (1 + percent / 100);\n');
    write(root, 'README.md', '# calc\n');
    git(root, ['add', '-A']);
    git(root, ['commit', '-q', '-m', 'base']);
    baseSha = git(root, ['rev-parse', 'HEAD']).trim();
  });

  afterEach(() => fs.rmSync(root, { recursive: true, force: true }));

  test('the playbook names the same complete-patch commands this test runs', () => {
    expect(PLAYBOOK).toContain('`git add -N -- <new paths>`, then `git diff --binary <base-sha> -- <task paths>`');
    expect(PLAYBOOK).toContain('Work in one worktree, ticket after ticket in dependency order');
  });

  test('ticket B builds on ticket A in one worktree, nothing is committed, and the patch is complete', () => {
    const taskPaths = ['src', 'README.md'];
    let graph = [ticket('A'), ticket('B', ['A'])];
    expect(analyzeTaskGraph(graph).ready).toEqual(['A']);

    // Ticket A: a new untracked helper plus a staged documentation change.
    write(root, 'src/percent.js', 'exports.clampPercent = p => Math.min(100, Math.max(0, p));\n');
    write(root, 'README.md', '# calc\n\nPercent values are clamped to 0..100.\n');
    git(root, ['add', 'README.md']);
    expect(require(path.join(root, 'src/percent.js')).clampPercent(150)).toBe(100);

    // A verified ticket without a commit or a patch digest cannot unlock its dependents.
    expect(() => analyzeTaskGraph([ticket('A', [], { status: 'integrated', checksPassed: true }), ticket('B', ['A'])]))
      .toThrow(/integration SHA or patch digest/);
    const patchAfterA = completePatch(root, baseSha, taskPaths);
    graph = [ticket('A', [], { status: 'integrated', checksPassed: true, patchDigest: digest(patchAfterA) }), ticket('B', ['A'])];
    expect(analyzeTaskGraph(graph)).toMatchObject({ ready: ['B'], integrated: ['A'] });

    // Ticket B, in the same worktree, uses A's helper without any merge or apply step.
    write(root, 'src/price.js', [
      "const { clampPercent } = require('./percent');",
      'exports.applyDiscount = (price, percent) => price * (1 - clampPercent(percent) / 100);',
      '',
    ].join('\n'));
    const price = require(path.join(root, 'src/price.js'));
    expect(price.applyDiscount(1000, 10)).toBe(900);
    expect(price.applyDiscount(80, 150)).toBe(0);

    const finalPatch = completePatch(root, baseSha, taskPaths);
    graph = [graph[0], ticket('B', ['A'], { status: 'integrated', checksPassed: true, patchDigest: digest(finalPatch) })];
    expect(analyzeTaskGraph(graph)).toMatchObject({ ready: [], waiting: [], integrated: ['A', 'B'] });

    // Nothing was committed anywhere.
    expect(git(root, ['rev-list', '--count', '--all']).trim()).toBe('1');
    expect(git(root, ['rev-parse', 'HEAD']).trim()).toBe(baseSha);

    // The kept-local patch holds the staged change, the new file and the unstaged change.
    expect(finalPatch).toContain('+++ b/src/percent.js');
    expect(finalPatch).toContain('+Percent values are clamped to 0..100.');
    expect(finalPatch).toContain('clampPercent(percent)');
    // A plain diff would have lost the staged README change and the new file.
    const plain = git(root, ['diff', '--binary', '--', ...taskPaths]);
    expect(plain).not.toContain('Percent values are clamped');

    // Applied to a fresh checkout of the base, the patch reproduces the final tree exactly.
    const clone = fs.mkdtempSync(path.join(os.tmpdir(), 'implement-spec-no-commit-clone-'));
    try {
      git(os.tmpdir(), ['clone', '-q', root, clone]);
      git(clone, ['checkout', '-q', baseSha]);
      git(clone, ['apply', '--index', '-'], finalPatch);
      for (const file of ['src/percent.js', 'src/price.js', 'README.md']) {
        expect(fs.readFileSync(path.join(clone, file), 'utf8')).toBe(fs.readFileSync(path.join(root, file), 'utf8'));
      }
    } finally {
      fs.rmSync(clone, { recursive: true, force: true });
    }
  });

  test('a ticket records either an integration commit or a patch digest, never both', () => {
    expect(() => analyzeTaskGraph([ticket('A', [], {
      status: 'integrated', checksPassed: true, integrationSha: 'a'.repeat(40), patchDigest: 'b'.repeat(64),
    })])).toThrow(/either an integration SHA or a patch digest/);
    expect(() => analyzeTaskGraph([ticket('A', [], { status: 'integrated', checksPassed: true, patchDigest: 'b'.repeat(40) })]))
      .toThrow(/integration SHA or patch digest/);
  });
});
