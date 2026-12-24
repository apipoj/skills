'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');
const {
  BOUNDS, ROOTS, VERSION_SLOTS, PROPERTIES, loadSnapshot, checkSnapshot,
  versionAgreement, exploreVersionUpdates, implicitPolicy, verifyInvariants, main,
} = require('../scripts/verify-invariants.cjs');
const platform = require('../scripts/generate-platform-artifacts.cjs');

const ROOT = path.resolve(__dirname, '..');
let coherent;
let contract;

function clone() {
  return { ...coherent, files: new Map(coherent.files), directories: new Set(coherent.directories) };
}

function editJson(snapshot, file, edit) {
  const value = JSON.parse(snapshot.files.get(file));
  edit(value);
  snapshot.files.set(file, JSON.stringify(value));
}

function expectViolation(snapshot, property, source) {
  const report = checkSnapshot(snapshot);
  expect(report.ok).toBe(false);
  expect(report.violations).toEqual(expect.arrayContaining([
    expect.objectContaining({ property, ...(source ? { source } : {}) }),
  ]));
  return report;
}

beforeAll(() => {
  coherent = loadSnapshot(ROOT);
  contract = JSON.parse(coherent.files.get('contracts/workflows.json'));
  for (const skill of contract.skills) {
    const file = `${skill.sources.en}/agents/openai.yaml`;
    if (coherent.files.has(file)) coherent.files.set(file, platform.renderOpenAiYaml(skill));
  }
});

test('a coherent finite graph passes every mapped property', () => {
  const result = checkSnapshot(coherent);
  expect(result.violations).toEqual([]);
  expect(result.ok).toBe(true);
  expect(result.complete).toBe(true);
  expect(Object.keys(result.obligations)).toEqual(Object.keys(PROPERTIES));
  expect(Object.values(result.obligations).every(count => count > 0)).toBe(true);
  expect(result.observed.workflows).toBe(contract.skills.length);
  expect(Object.keys(result.fingerprints)).toHaveLength(coherent.files.size);
});

test('the independent artifact relation agrees with the actual generator on every emitted artifact', () => {
  const manifest = JSON.parse(coherent.files.get('manifest.json'));
  const artifacts = platform.buildArtifactMap(contract, manifest, ROOT);
  for (const [file, text] of artifacts) {
    expect(coherent.files.get(file.replaceAll(path.sep, '/')).replace(/\r\n/g, '\n')).toBe(text);
  }
});

test.each(VERSION_SLOTS.map((slot, index) => [slot[0], index]))('rejects independent version drift in %s (slot %i)', (_, index) => {
  const snapshot = clone();
  const [file, keys] = VERSION_SLOTS[index];
  if (keys === null) snapshot.files.set(file, 'Release v0.0.0\n');
  else editJson(snapshot, file, value => {
    const owner = keys.slice(0, -1).reduce((object, key) => object[key], value);
    owner[keys.at(-1)] = '0.0.0';
  });
  expectViolation(snapshot, 'VERSION');
});

test('every version-update state and update edge is accounted for', () => {
  const model = exploreVersionUpdates();
  expect(model).toEqual({ slots: 10, states: 1024, transitions: 5120, accepted: 1, counterexamples: [] });
  for (let mask = 0; mask < 2 ** VERSION_SLOTS.length; mask++) {
    const values = VERSION_SLOTS.map((_, index) => mask & 2 ** index ? 'release' : 'stale');
    expect(versionAgreement(values, 'release')).toBe(mask === 2 ** VERSION_SLOTS.length - 1);
  }
  expect(versionAgreement([], 'release')).toBe(false);
});

test('all four skill surfaces are required for every workflow', () => {
  let cases = 0;
  for (const skill of contract.skills) {
    for (const root of [skill.sources.th, skill.sources.en, `plugins/spk/skills/${skill.id}`, `plugins/spk-codex/skills/${skill.id}`]) {
      const snapshot = clone();
      const file = `${root}/SKILL.md`;
      snapshot.files.delete(file);
      expectViolation(snapshot, 'OWNERSHIP', file);
      cases++;
    }
  }
  expect(cases).toBe(contract.skills.length * 4);
});

test('all generated activation policies are checked against each contract value', () => {
  for (const skill of contract.skills) {
    for (const root of [skill.sources.th, skill.sources.en, `plugins/spk-codex/skills/${skill.id}`]) {
      const snapshot = clone();
      const file = `${root}/agents/openai.yaml`;
      snapshot.files.set(file, `policy:\n  allow_implicit_invocation: ${!skill.activation.allowImplicitInvocation}\n`);
      expectViolation(snapshot, 'ACTIVATION', file);
    }
  }
});

test('omitted policy defaults to implicit, and malformed or duplicate policy fails closed', () => {
  const skill = contract.skills.find(entry => !entry.activation.allowImplicitInvocation);
  const file = `${skill.sources.en}/agents/openai.yaml`;
  for (const text of ['interface: {}\n', 'policy:\n  allow_implicit_invocation: perhaps\n', 'policy:\n  allow_implicit_invocation: false\n  allow_implicit_invocation: false\n']) {
    const snapshot = clone();
    snapshot.files.set(file, text);
    expectViolation(snapshot, 'ACTIVATION', file);
  }
});

test('policy extraction rejects out-of-section keys and unsupported YAML forms', () => {
  for (const text of ['other:\n  allow_implicit_invocation: false\n', 'policy:\n    allow_implicit_invocation: false\n', 'policy: {allow_implicit_invocation: false}\n',
    'policy:\n  allow_implicit_invocation: false\npolicy:\n  other: true\n']) {
    expect(implicitPolicy(text).valid).toBe(false);
  }
  expect(implicitPolicy('interface: {}\n')).toEqual({ valid: true, value: true });
  expect(implicitPolicy('policy:\n  allow_implicit_invocation: false\n')).toEqual({ valid: true, value: false });
});

test('canonical response text and autonomy contracts cannot silently drift', () => {
  const snapshot = clone();
  const skill = contract.skills[0];
  const file = `${skill.sources.en}/SKILL.md`;
  snapshot.files.set(file, snapshot.files.get(file).replace(contract.responsePolicy.block, 'controlled policy drift'));
  expectViolation(snapshot, 'RESPONSE', file);
  editJson(snapshot, 'contracts/workflows.json', value => { value.autonomyProfiles.afk_local.repairBudget = 1; });
  expectViolation(snapshot, 'AUTONOMY');
});

test('every copied skill dependency is checked, and failure witnesses map to its source', () => {
  let cases = 0;
  for (const skill of contract.skills) {
    for (const file of coherent.files.keys()) {
      if (!file.startsWith(`${skill.sources.en}/`) || file === `${skill.sources.en}/SKILL.md` || file.startsWith(`${skill.sources.en}/agents/`)) continue;
      const relative = file.slice(skill.sources.en.length + 1);
      for (const root of ['plugins/spk', 'plugins/spk-codex']) {
        const target = `${root}/skills/${skill.id}/${relative}`;
        const snapshot = clone();
        snapshot.files.set(target, 'controlled stale dependency');
        const report = expectViolation(snapshot, 'DEPENDENCY', target);
        expect(report.violations).toContainEqual({ property: 'DEPENDENCY', source: target, witness: { source: file } });
        cases++;
      }
    }
  }
  expect(cases).toBe(checkSnapshot(coherent).observed.dependencyEdges);
});

test.each([
  ['manifest.json', value => value.commands.pop(), 'ROSTER'],
  ['contracts/workflows.json', value => value.skills.pop(), 'ROSTER'],
  ['contracts/workflows.json', value => { value.skills[1].sources = value.skills[0].sources; }, 'OWNERSHIP'],
  ['contracts/workflows.json', value => { value.skills[0].sources.en = '../outside'; }, 'OWNERSHIP'],
  ['contracts/workflows.json', value => { value.skills[0].tier = 'compat'; value.skills[0].aliasFor = value.skills[0].id; }, 'ALIAS'],
  ['contracts/workflows.json', value => { value.skills[0].aliasFor = 'missing'; }, 'ALIAS'],
  ['manifest.json', value => { value.commands[0] = { name: value.commands[0].name, agent: 'missing' }; }, 'SCHEMA'],
  ['plugins/spk/manifest.json', value => { value.commands.pop(); }, 'EMBEDDED_MANIFEST'],
  ['plugins/spk/hooks/hooks.json', value => { value.hooks.Stop = [{ command: 'echo unsafe' }]; }, 'ISOLATION'],
  ['plugins/spk/hooks/hooks.json', value => { value.hooks.Stop[0].hooks[0].args[0] = './check.cjs'; }, 'ISOLATION'],
  ['plugins/spk/hooks/hooks.json', value => { value.hooks.SessionStart = value.hooks.Stop; }, 'ISOLATION'],
  ['plugins/spk-codex/hooks/hooks.json', value => { value.hooks.Stop = [{ hooks: [] }]; }, 'ISOLATION'],
  ['plugins/spk/.claude-plugin/plugin.json', value => { value.hooks = { SessionStart: [] }; }, 'ISOLATION'],
  ['.claude-plugin/marketplace.json', value => { value.plugins[0].hooks = { SessionStart: [] }; }, 'ISOLATION'],
  ['docs/upstream/upstream-lock.json', value => { value.commit = 'a'.repeat(40); }, 'UPSTREAM_PIN'],
  ['docs/upstream/upstream-lock.json', value => { value.skillPins.retro = 'a'.repeat(40); }, 'UPSTREAM_PIN'],
  ['docs/upstream/reference-hashes.json', value => { delete value.pages[Object.keys(value.pages)[0]]; }, 'UPSTREAM_HASH'],
  ['docs/upstream/reference-hashes.json', value => { value.pages['../../outside'] = 'a'.repeat(64); }, 'UPSTREAM_HASH'],
  ['evals/skilllab-scenarios.json', value => value.skills.pop(), 'CORPUS'],
  ['evals/skilllab-scenarios.json', value => { value.skills[0].parity.providers.pop(); }, 'CORPUS'],
  ['package.json', value => { value.scripts['verify:release'] = 'npm run unknown'; }, 'GATE'],
  ['package.json', value => { value.scripts['verify:release'] += ' && npm run verify:invariants'; }, 'GATE'],
  ['.claude-plugin/marketplace.json', value => { value.plugins[0].source = './plugins/spk-codex'; }, 'NAMESPACE'],
  ['plugins/spk/hooks/hooks.json', value => { value.hooks = 2; }, 'ISOLATION'],
])('rejects a controlled %s mutation (%s)', (file, mutate, property) => {
  const snapshot = clone();
  editJson(snapshot, file, mutate);
  expectViolation(snapshot, property);
});

test.each([
  ['locales/en/skills/engineering/start/SKILL.md', '\nControlled drift', 'MIRROR'],
  ['plugins/spk-codex/skills/start/agents/openai.yaml', '\nControlled drift', 'GENERATED'],
  ['plugins/spk/skills/start/unowned.txt', 'orphan', 'DEPENDENCY'],
  ['locales/en/skills/engineering/orphan/SKILL.md', 'orphan', 'OWNERSHIP'],
  ['plugins/spk-codex/orphan.txt', 'orphan', 'GENERATED'],
  ['plugins/spk/skills/start/agents/openai.yaml', 'policy: {}', 'ISOLATION'],
  ['plugins/spk/agents/orphan.md', 'orphan', 'AGENT'],
  ['docs/engineering/orphan.md', 'unindexed', 'UPSTREAM_HASH'],
])('detects stale or orphaned %s', (file, suffix, property) => {
  const snapshot = clone();
  snapshot.files.set(file, (snapshot.files.get(file) || '') + suffix);
  expectViolation(snapshot, property, file);
});

test('rejects a missing stop check script', () => {
  const snapshot = clone();
  snapshot.files.delete('plugins/spk/hooks/stop-check.cjs');
  expectViolation(snapshot, 'ISOLATION', 'plugins/spk/hooks/stop-check.cjs');
});

test('rejects orphan empty skill directories and excluded buckets in either locale', () => {
  const snapshot = clone();
  snapshot.directories.add('locales/en/skills/engineering/orphan');
  snapshot.directories.add('locales/en/skills/personal');
  expectViolation(snapshot, 'OWNERSHIP');
  expectViolation(snapshot, 'UPSTREAM_PIN');
});

test('detects identity, target, date, router and retained-hash corruption', () => {
  const snapshot = clone();
  snapshot.files.set('plugins/spk/skills/start/SKILL.md', '---\nname: wrong\ndescription: test\n---\nNo routing lines.\n');
  snapshot.files.set('plugins/spk/agents/planner.md', '---\nname: wrong\n---\n');
  snapshot.files.set('CHANGELOG.md', '## 0.0.0 - 2000-01-01\n');
  const index = JSON.parse(snapshot.files.get('docs/upstream/reference-hashes.json'));
  snapshot.files.set(Object.keys(index.skillMirrors)[0], 'controlled hash mismatch');
  const report = checkSnapshot(snapshot);
  const properties = report.violations.map(violation => violation.property);
  expect(properties).toEqual(expect.arrayContaining(['SKILL_IDENTITY', 'AGENT', 'RELEASE_DATE', 'ROUTER', 'UPSTREAM_HASH']));
});

test('bad JSON and absent metadata produce explicit incomplete failures without echoing input', () => {
  for (const file of ['manifest.json', 'contracts/workflows.json']) {
    const snapshot = clone();
    snapshot.files.set(file, '{private-canary-not-for-output');
    const report = expectViolation(snapshot, 'INPUT', file);
    expect(report.complete).toBe(false);
    expect(JSON.stringify(report)).not.toContain('private-canary-not-for-output');
    snapshot.files.delete(file);
    expectViolation(snapshot, 'INPUT', file);
  }
});

test('the workflow bound rejects oversize input without claiming completion', () => {
  const snapshot = clone();
  editJson(snapshot, 'contracts/workflows.json', value => {
    value.skills = Array.from({ length: BOUNDS.skills + 1 }, () => value.skills[0]);
  });
  const report = expectViolation(snapshot, 'INPUT');
  expect(report.complete).toBe(false);
});

test('snapshot capture rejects symlinks, unsafe ancestors and every resource cutoff', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'spk-invariants-'));
  try {
    fs.writeFileSync(path.join(root, 'manifest.json'), '{}');
    expect(loadSnapshot(root).files.get('manifest.json')).toBe('{}');
    for (const bound of [{ entries: 0 }, { bytes: 1 }, { fileBytes: 1 }, { depth: 0 }]) {
      expect(() => loadSnapshot(root, { ...BOUNDS, ...bound })).toThrow('INPUT:');
    }
    fs.symlinkSync('manifest.json', path.join(root, 'package.json'));
    expect(() => loadSnapshot(root)).toThrow('symlinks');
    expect(verifyInvariants(root)).toMatchObject({ ok: false, complete: false });
    fs.unlinkSync(path.join(root, 'package.json'));
    fs.symlinkSync(root, path.join(root, 'locales'));
    expect(() => loadSnapshot(root)).toThrow('ancestor symlink');
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test('the CLI returns nonzero for current violations and rejects unknown arguments', () => {
  const io = { stdout: { write: jest.fn() }, stderr: { write: jest.fn() } };
  const report = verifyInvariants(ROOT);
  expect(main([], io)).toBe(report.ok ? 0 : 1);
  expect(main(['--json'], io)).toBe(report.ok ? 0 : 1);
  expect(main(['--unknown'], io)).toBe(2);
  expect(io.stderr.write).toHaveBeenCalledWith(expect.stringContaining('Usage:'));
  expect(ROOTS).toContain('scripts');
});
