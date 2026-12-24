#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { validateManifest } = require('./validate-manifest.cjs');
const platform = require('./generate-platform-artifacts.cjs');
const upstream = require('./check-upstream-drift.cjs');
const { bodyOf, normalizeEol } = require('./sync-upstream-docs.cjs');
const { EXCLUDED_IDS } = require('./verify-router-coverage.cjs');
const { CANONICAL_PARAGRAPHS, collectContractDriftErrors } = require('./verify-autonomy-profiles.cjs');
const { validateCorpus, expandScenarios } = require('./skilllab.cjs');

const REPO_ROOT = path.resolve(__dirname, '..');
const BOUNDS = Object.freeze({ entries: 20000, bytes: 64 * 1024 * 1024, fileBytes: 4 * 1024 * 1024, depth: 24, skills: 128 });
const ROOTS = Object.freeze([
  'manifest.json', 'package.json', 'package-lock.json', 'contracts/workflows.json',
  'skills', 'locales/en/skills', 'plugins/spk', 'plugins/spk-codex',
  '.claude-plugin/marketplace.json', '.agents/plugins/marketplace.json',
  'USER_GUIDE.md', 'USER_GUIDE-EN.md', 'CHANGELOG.md',
  'docs/upstream', 'docs/engineering', 'docs/productivity',
  'evals/skilllab-scenarios.json', 'scripts', 'schemas',
  'extras/skills/verify-release-invariants',
  'AGENTS.md', 'CLAUDE.md', 'tests/verify-invariants.test.js', 'tests/workflow-authority.test.js',
]);
const CLAUDE_HOOKS = Object.freeze({
  hooks: {
    Stop: [{
      hooks: [{ type: 'command', command: 'node', args: ['${CLAUDE_PLUGIN_ROOT}/hooks/stop-check.cjs', 'hook', '--data', '${CLAUDE_PLUGIN_DATA}'], timeout: 600 }],
    }],
  },
});
const VERSION_SLOTS = Object.freeze([
  ['package.json', ['version']],
  ['package-lock.json', ['version']],
  ['package-lock.json', ['packages', '', 'version']],
  ['plugins/spk/.claude-plugin/plugin.json', ['version']],
  ['plugins/spk-codex/.codex-plugin/plugin.json', ['version']],
  ['.claude-plugin/marketplace.json', ['plugins', 0, 'version']],
  ['plugins/spk/manifest.json', ['version']],
  ['plugins/spk-codex/manifest.json', ['version']],
  ['USER_GUIDE.md', null], ['USER_GUIDE-EN.md', null],
]);
const PROPERTIES = Object.freeze({
  INPUT: ['AGENTS.md#Sources of truth', 'scripts/verify-invariants.cjs#loadSnapshot'],
  SCHEMA: ['scripts/validate-manifest.cjs#validateManifest', 'scripts/generate-platform-artifacts.cjs#validateContract'],
  ROSTER: ['manifest.json#/commands', 'contracts/workflows.json#/skills'],
  OWNERSHIP: ['contracts/workflows.json#/skills/*/sources', 'scripts/verify-native-skills.cjs#collectNativeSkillErrors'],
  ALIAS: ['scripts/generate-platform-artifacts.cjs#validateContract'],
  TARGET: ['manifest.json#/commands', 'scripts/verify-manifest-sync.cjs#collectManifestSyncErrors'],
  VERSION: ['scripts/verify-manifest-sync.cjs#collectVersionSyncErrors', 'scripts/generate-platform-artifacts.cjs#buildArtifactMap'],
  RELEASE_DATE: ['scripts/verify-manifest-sync.cjs#collectReleaseDateErrors'],
  EMBEDDED_MANIFEST: ['scripts/generate-platform-artifacts.cjs#buildArtifactMap'],
  SKILL_IDENTITY: ['scripts/generate-platform-artifacts.cjs#validateSharedSkills'],
  MIRROR: ['scripts/verify-mirror-parity.cjs#collectMirrorParityErrors'],
  ACTIVATION: ['contracts/workflows.json#/skills/*/activation', 'scripts/generate-platform-artifacts.cjs#renderOpenAiYaml', 'tests/workflow-authority.test.js'],
  RESPONSE: ['scripts/verify-response-policy.cjs#collectResponsePolicyErrors'],
  AUTONOMY: ['scripts/verify-autonomy-profiles.cjs#collectContractDriftErrors', 'scripts/verify-autonomy-profiles.cjs#CANONICAL_PARAGRAPHS'],
  DEPENDENCY: ['scripts/generate-platform-artifacts.cjs#addSkillDependencyArtifacts'],
  GENERATED: ['scripts/generate-platform-artifacts.cjs#buildArtifactMap', 'scripts/generate-platform-artifacts.cjs#compareArtifactMap'],
  ISOLATION: ['plugins/spk/AGENTS.md#Guardrails', 'scripts/generate-platform-artifacts.cjs#validatePackagingIsolation'],
  AGENT: ['scripts/verify-manifest-sync.cjs#collectManifestSyncErrors'],
  ROUTER: ['scripts/verify-router-coverage.cjs#collectRouterCoverageErrors'],
  UPSTREAM_PIN: ['scripts/check-upstream-drift.cjs#collectUpstreamProvenanceErrors'],
  UPSTREAM_HASH: ['scripts/check-upstream-drift.cjs#collectReferenceDocErrors'],
  CORPUS: ['scripts/skilllab.cjs#validateCorpus'],
  GATE: ['package.json#/scripts/verify:release', 'scripts/AGENTS.md#When Editing Here'],
  NAMESPACE: ['AGENTS.md#Purpose', '.claude-plugin/marketplace.json', '.agents/plugins/marketplace.json'],
});

function sha256(value) {
  return crypto.createHash('sha256').update(value).digest('hex');
}

function safeRelative(value) {
  return typeof value === 'string' && value.length > 0 &&
    !/[\\\x00-\x1f:]/.test(value) && !path.posix.isAbsolute(value) &&
    value.split('/').every(part => part !== '' && part !== '.' && part !== '..');
}

function loadSnapshot(root = REPO_ROOT, bounds = BOUNDS) {
  const files = new Map();
  const directories = new Set();
  let entries = 0;
  let bytes = 0;
  const visit = (relative, depth) => {
    if (!safeRelative(relative) || depth > bounds.depth) throw new Error('INPUT: path/depth bound exceeded');
    const absolute = path.join(root, relative);
    let stat;
    try { stat = fs.lstatSync(absolute); } catch (error) {
      if (error.code === 'ENOENT') return;
      throw new Error('INPUT: unreadable entry');
    }
    if (++entries > bounds.entries) throw new Error('INPUT: entry bound exceeded');
    if (stat.isSymbolicLink()) throw new Error('INPUT: symlinks are outside the model');
    if (stat.isDirectory()) {
      directories.add(relative);
      for (const name of fs.readdirSync(absolute).sort()) visit(`${relative}/${name}`, depth + 1);
    } else if (stat.isFile()) {
      if (stat.size > bounds.fileBytes || bytes + stat.size > bounds.bytes) throw new Error('INPUT: byte bound exceeded');
      const content = fs.readFileSync(absolute);
      bytes += content.length;
      if (content.length > bounds.fileBytes || bytes > bounds.bytes) throw new Error('INPUT: byte bound exceeded');
      files.set(relative, content.toString('utf8'));
    } else {
      throw new Error('INPUT: non-regular entry is outside the model');
    }
  };
  if (fs.lstatSync(root).isSymbolicLink()) throw new Error('INPUT: root symlink is outside the model');
  for (const relative of ROOTS) {
    const parts = relative.split('/');
    for (let i = 1; i < parts.length; i++) {
      const ancestor = path.join(root, ...parts.slice(0, i));
      if (fs.existsSync(ancestor) && fs.lstatSync(ancestor).isSymbolicLink()) throw new Error('INPUT: ancestor symlink is outside the model');
    }
    visit(relative, relative.split('/').length);
  }
  return { files, directories, entries, bytes };
}

function versionAgreement(values, expected) {
  return values.length === VERSION_SLOTS.length && values.every(value => value === expected);
}

function implicitPolicy(text) {
  const lines = text.replace(/\r\n/g, '\n').split('\n');
  const sections = lines.map((line, index) => /^policy:\s*$/.test(line) ? index : -1).filter(index => index >= 0);
  const mentions = lines.filter(line => !/^\s*#/.test(line) && /allow_implicit_invocation/.test(line));
  if (mentions.length === 0) return { valid: sections.length <= 1, value: true };
  if (sections.length !== 1 || mentions.length !== 1) return { valid: false };
  for (let index = sections[0] + 1; index < lines.length; index++) {
    const line = lines[index];
    if (/^\S/.test(line)) break;
    const match = line.match(/^  allow_implicit_invocation:\s*(true|false)\s*$/);
    if (match) return { valid: true, value: match[1] === 'true' };
  }
  return { valid: false };
}

function exploreVersionUpdates() {
  const slots = VERSION_SLOTS.length;
  let states = 0;
  let transitions = 0;
  let accepted = 0;
  const counterexamples = [];
  for (let mask = 0; mask < 2 ** slots; mask++) {
    const values = VERSION_SLOTS.map((_, index) => mask & (2 ** index) ? 'current' : 'other');
    const allowsRelease = versionAgreement(values, 'current');
    states++;
    if (allowsRelease) accepted++;
    if (allowsRelease !== (mask === 2 ** slots - 1)) counterexamples.push({ mask });
    for (let index = 0; index < slots; index++) {
      if (!(mask & (2 ** index))) transitions++;
    }
  }
  return { slots, states, transitions, accepted, counterexamples };
}

function checkSnapshot(snapshot) {
  const { files, directories } = snapshot;
  const violations = [];
  const obligations = Object.fromEntries(Object.keys(PROPERTIES).map(id => [id, 0]));
  const assert = (id, condition, source, witness = {}) => {
    obligations[id]++;
    if (!condition) violations.push({ property: id, source, witness });
  };
  const json = file => {
    assert('INPUT', files.has(file), file);
    if (!files.has(file)) return null;
    try { return JSON.parse(files.get(file)); } catch {
      assert('INPUT', false, file, { reason: 'invalid JSON; content omitted' });
      return null;
    }
  };
  const manifest = json('manifest.json');
  const contract = json('contracts/workflows.json');
  const finish = (complete, counts = {}) => ({
    ok: complete && violations.length === 0, complete, method: 'exhaustive finite relations and version-update equality abstraction',
    bounds: BOUNDS, observed: { entries: snapshot.entries, files: files.size, bytes: snapshot.bytes, ...counts },
    obligations, violations, sourceMap: PROPERTIES, versionModel: exploreVersionUpdates(),
    tool: { node: process.version, checker: 'scripts/verify-invariants.cjs' },
    fingerprints: Object.fromEntries([...files].sort(([a], [b]) => a.localeCompare(b)).map(([file, text]) => [file, sha256(text)])),
    assumptions: ['Immutable checkout during capture; UTF-8 text with CRLF normalized for parity.', 'No network, concurrent release writes, host execution, or cryptographic authenticity proof.'],
  });
  if (!manifest || !contract) return finish(false);
  assert('INPUT', !Array.isArray(contract.skills) || contract.skills.length <= BOUNDS.skills, 'contracts/workflows.json#/skills');
  assert('INPUT', !Array.isArray(manifest.commands) || manifest.commands.length <= BOUNDS.skills, 'manifest.json#/commands');
  if ((contract.skills?.length || 0) > BOUNDS.skills || (manifest.commands?.length || 0) > BOUNDS.skills) return finish(false);
  let schemaValid = false;
  try {
    schemaValid = validateManifest(manifest).valid;
    assert('SCHEMA', schemaValid, 'manifest.json');
    const errors = platform.validateContract(contract, manifest);
    assert('SCHEMA', errors.length === 0, 'contracts/workflows.json', { errorCount: errors.length });
  } catch {
    assert('SCHEMA', false, 'contracts/workflows.json', { reason: 'invalid shape; content omitted' });
  }
  if (!schemaValid || !Array.isArray(contract.skills) || contract.skills.some(skill => !skill || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(skill.id))) return finish(false);
  const skills = contract.skills;
  assert('INPUT', skills.length <= BOUNDS.skills, 'contracts/workflows.json#/skills', { count: skills.length });
  if (skills.length > BOUNDS.skills) return finish(false);
  const ids = skills.map(skill => skill.id);
  const commands = manifest.commands.map(command => command.name.slice(1));
  const sameSet = (a, b) => a.length === b.length && new Set(a).size === a.length && a.every(item => b.includes(item));
  assert('ROSTER', sameSet(ids, commands), 'manifest.json#/commands');
  const byId = new Map(skills.map(skill => [skill.id, skill]));
  const expectedSkillFiles = new Set();
  const sourceOwners = new Map();
  let dependencyEdges = 0;
  assert('AUTONOMY', collectContractDriftErrors(contract).length === 0, 'contracts/workflows.json#/autonomyProfiles');
  for (let left = 0; left < skills.length; left++) {
    for (let right = left + 1; right < skills.length; right++) {
      assert('OWNERSHIP', skills[left].id !== skills[right].id &&
        ['th', 'en'].every(locale => skills[left].sources?.[locale] !== skills[right].sources?.[locale]),
      `contracts/workflows.json#/skills/${left}/sources`, { otherIndex: right });
    }
  }
  for (const [index, skill] of skills.entries()) {
    const source = `contracts/workflows.json#/skills/${index}`;
    if (skill.tier === 'compat') {
      assert('ALIAS', byId.get(skill.aliasFor)?.tier === 'core' && skill.aliasFor !== skill.id, `${source}/aliasFor`);
    } else {
      assert('ALIAS', skill.tier === 'core' && skill.aliasFor === undefined, source);
    }
    const buckets = skill.tier === 'compat' ? 'compat' : '(?:engineering|productivity|operations|knowledge)';
    assert('OWNERSHIP', skill.sources?.en === `locales/en/${skill.sources?.th}`, `${source}/sources`);
    const roots = [`plugins/spk/skills/${skill.id}`, `plugins/spk-codex/skills/${skill.id}`];
    for (const [locale, prefix] of [['th', 'skills'], ['en', 'locales/en/skills']]) {
      const relative = skill.sources?.[locale];
      const valid = safeRelative(relative) && new RegExp(`^${prefix}/${buckets}/${skill.id}$`).test(relative);
      assert('OWNERSHIP', valid, `${source}/sources/${locale}`);
      if (!valid) continue;
      assert('OWNERSHIP', !sourceOwners.has(relative), `${source}/sources/${locale}`);
      sourceOwners.set(relative, skill.id);
      roots.push(relative);
    }
    for (const root of roots) {
      const file = `${root}/SKILL.md`;
      expectedSkillFiles.add(file);
      assert('OWNERSHIP', directories.has(root) && files.has(file), file);
      const parsed = platform.parseFrontmatter(files.get(file) || '');
      const codex = root.startsWith('plugins/spk-codex/');
      assert('SKILL_IDENTITY', parsed?.fields.name === skill.id && !!parsed?.fields.description && !!parsed?.body.trim(), file);
      const locale = root.startsWith('skills/') ? 'th' : 'en';
      assert('SKILL_IDENTITY', parsed?.fields.description === skill.locales?.[locale]?.description, file);
      if (locale === 'en') {
        const text = normalizeEol(files.get(file) || '');
        const policy = contract.responsePolicy;
        const section = `${policy?.heading}\n\n${policy?.block}`;
        assert('RESPONSE', !!policy?.heading && !!policy?.block && !!policy?.choicePromptAddendum && text.includes(section) &&
          (!text.includes(policy.choicePromptAddendum) || text.includes(`${section}\n\n${policy.choicePromptAddendum}`)) && !text.includes('## Thai-first Experience'), file);
        assert('AUTONOMY', !!CANONICAL_PARAGRAPHS[skill.autonomyProfile] && text.includes(CANONICAL_PARAGRAPHS[skill.autonomyProfile]), file);
        assert('ISOLATION', platform.FORBIDDEN_SHARED_SKILL_PATTERNS.every(({ pattern }) => !pattern.test(text)), file);
      }
      const disabled = parsed?.fields['disable-model-invocation'];
      assert('ACTIVATION', codex ? disabled === undefined :
        (skill.activation?.allowImplicitInvocation === false ? disabled === true : disabled === undefined), file);
      const metadataFile = `${root}/agents/openai.yaml`;
      if (files.has(metadataFile)) {
        const policy = implicitPolicy(files.get(metadataFile));
        assert('ACTIVATION', policy.valid && policy.value === skill.activation?.allowImplicitInvocation,
          metadataFile, { workflow: skill.id, expectedImplicit: skill.activation?.allowImplicitInvocation, effectiveImplicit: policy.value ?? null });
      }
    }
    const english = skill.sources?.en;
    if (!safeRelative(english) || !sourceOwners.has(english)) continue;
    const canonical = `plugins/spk/skills/${skill.id}`;
    assert('MIRROR', normalizeEol(files.get(`${english}/SKILL.md`) || '') === normalizeEol(files.get(`${canonical}/SKILL.md`) || ''), `${english}/SKILL.md`);
    const dependencies = [...files.keys()].filter(file => file.startsWith(`${english}/`) && file !== `${english}/SKILL.md` && !file.startsWith(`${english}/agents/`));
    const expectedDependencies = new Set(dependencies.map(file => file.slice(english.length + 1)));
    for (const file of files.keys()) {
      if (file.startsWith(`${canonical}/`) && file !== `${canonical}/SKILL.md` && !file.startsWith(`${canonical}/agents/`)) {
        assert('DEPENDENCY', expectedDependencies.has(file.slice(canonical.length + 1)), file);
      }
    }
    for (const dependency of dependencies) {
      const relative = dependency.slice(english.length + 1);
      for (const root of [`plugins/spk/skills/${skill.id}`, `plugins/spk-codex/skills/${skill.id}`]) {
        dependencyEdges++;
        assert('DEPENDENCY', normalizeEol(files.get(dependency)) === normalizeEol(files.get(`${root}/${relative}`) || ''), `${root}/${relative}`, { source: dependency });
      }
    }
  }
  for (const file of files.keys()) {
    if (/^(skills|locales\/en\/skills|plugins\/spk(?:-codex)?\/skills)\/.*\/SKILL\.md$/.test(file)) {
      assert('OWNERSHIP', expectedSkillFiles.has(file), file);
    }
  }
  for (const directory of directories) {
    if (/^plugins\/spk(?:-codex)?\/skills\/[^/]+$/.test(directory) || /^(?:skills|locales\/en\/skills)\/[^/]+\/[^/]+$/.test(directory)) {
      assert('OWNERSHIP', expectedSkillFiles.has(`${directory}/SKILL.md`), directory);
    }
  }
  const agents = [...manifest.agents.orchestrators, ...manifest.agents.specialists];
  const agentNames = agents.map(agent => agent.name);
  assert('AGENT', new Set(agentNames).size === agentNames.length, 'manifest.json#/agents');
  for (const agent of agents) {
    const file = `plugins/spk/agents/${agent.name}.md`;
    const parsed = platform.parseFrontmatter(files.get(file) || '');
    assert('AGENT', !!parsed && ['name', 'model', 'color'].every(key => parsed.fields[key] === agent[key]) && !!parsed.fields.description, file);
  }
  for (const file of files.keys()) {
    const match = file.match(/^plugins\/spk\/agents\/([^/]+)\.md$/);
    if (match) assert('AGENT', agentNames.includes(match[1]), file);
  }
  for (const [index, command] of manifest.commands.entries()) {
    const targets = ['agent', 'orchestrator', 'direct'].filter(key => Object.hasOwn(command, key));
    assert('TARGET', targets.length === 1 &&
      (targets[0] === 'direct' ? command.direct === true : manifest.agents[targets[0] === 'agent' ? 'specialists' : 'orchestrators'].some(agent => agent.name === command[targets[0]])), `manifest.json#/commands/${index}`);
  }
  const values = VERSION_SLOTS.map(([file, keys]) => {
    if (keys === null) {
      const versions = [...(files.get(file) || '').matchAll(/\bv(\d+\.\d+\.\d+(?:-[\w.-]+)?)/g)].map(match => match[1]);
      return versions.length > 0 && versions.every(version => version === manifest.version) ? manifest.version : null;
    }
    return keys.reduce((value, key) => value?.[key], json(file));
  });
  values.forEach((value, index) => assert('VERSION', value === manifest.version, `${VERSION_SLOTS[index][0]}#/${VERSION_SLOTS[index][1]?.join('/') || 'release-claims'}`));
  assert('VERSION', versionAgreement(values, manifest.version), 'manifest.json#/version');
  assert('VERSION', exploreVersionUpdates().counterexamples.length === 0, 'scripts/verify-invariants.cjs#versionAgreement');
  for (const root of ['plugins/spk', 'plugins/spk-codex']) {
    assert('EMBEDDED_MANIFEST', JSON.stringify(json(`${root}/manifest.json`)) === JSON.stringify(manifest), `${root}/manifest.json`);
  }
  const release = (files.get('CHANGELOG.md') || '').match(/^## (\d+\.\d+\.\d+) - (\d{4}-\d{2}-\d{2})/m);
  assert('RELEASE_DATE', !!release && release[1] === manifest.version && release[2] === manifest.released &&
    /^\d{4}-\d{2}-\d{2}$/.test(manifest.released) && new Date(manifest.released).toISOString().slice(0, 10) === manifest.released, 'CHANGELOG.md');
  const expectedGenerated = new Map([
    ['plugins/spk-codex/hooks/hooks.json', platform.CODEX_HOOKS],
    ['.agents/plugins/marketplace.json', platform.renderMarketplace(contract)],
    ['plugins/spk-codex/.codex-plugin/plugin.json', platform.renderPluginManifest(contract, manifest)],
  ]);
  for (const skill of skills) {
    const source = `plugins/spk/skills/${skill.id}/SKILL.md`;
    if (platform.parseFrontmatter(files.get(source) || '')) expectedGenerated.set(`plugins/spk-codex/skills/${skill.id}/SKILL.md`, platform.renderCodexSkill(files.get(source)));
    if (skill.locales?.en && skill.locales?.th && safeRelative(skill.sources?.th)) {
      expectedGenerated.set(`plugins/spk-codex/skills/${skill.id}/agents/openai.yaml`, platform.renderOpenAiYaml(skill));
      expectedGenerated.set(`${skill.sources.th}/agents/openai.yaml`, platform.renderOpenAiYaml(skill, 'th'));
    }
  }
  const expectedCodex = new Set(['plugins/spk-codex/manifest.json']);
  for (const [file, expected] of expectedGenerated) {
    assert('GENERATED', normalizeEol(files.get(file) || '') === expected, file);
    if (file.startsWith('plugins/spk-codex/')) expectedCodex.add(file);
  }
  for (const file of files.keys()) {
    for (const entry of platform.CODEX_RUNTIME_COPY_ENTRIES) {
      const source = `plugins/spk/${entry}`;
      if (file === source || file.startsWith(`${source}/`)) {
        const target = file.replace('plugins/spk/', 'plugins/spk-codex/');
        expectedCodex.add(target);
        assert('GENERATED', normalizeEol(files.get(file)) === normalizeEol(files.get(target) || ''), target, { source: file });
      }
    }
    for (const skill of skills) {
      const english = skill.sources?.en;
      if (!safeRelative(english) || !file.startsWith(`${english}/`) || file === `${english}/SKILL.md` || file.startsWith(`${english}/agents/`)) continue;
      expectedCodex.add(`plugins/spk-codex/skills/${skill.id}/${file.slice(english.length + 1)}`);
    }
    assert('ISOLATION', file !== 'plugins/spk/.codex-plugin/plugin.json' && !/^plugins\/spk\/skills\/[^/]+\/agents\/openai\.yaml$/.test(file), file);
  }
  for (const file of files.keys()) {
    if (file.startsWith('plugins/spk-codex/')) assert('GENERATED', expectedCodex.has(file), file);
  }
  // The stop check is the only runtime hook, and only Claude Code gets it. Any other registration is a violation.
  for (const [root, expected] of [['plugins/spk', CLAUDE_HOOKS], ['plugins/spk-codex', { hooks: {} }]]) {
    assert('ISOLATION', JSON.stringify(json(`${root}/hooks/hooks.json`)) === JSON.stringify(expected), `${root}/hooks/hooks.json`);
  }
  assert('ISOLATION', files.has('plugins/spk/hooks/stop-check.cjs'), 'plugins/spk/hooks/stop-check.cjs');
  const claudePlugin = json('plugins/spk/.claude-plugin/plugin.json');
  const claudeMarketplace = json('.claude-plugin/marketplace.json');
  // Claude Code merges hooks that these two files declare with hooks/hooks.json.
  assert('ISOLATION', claudePlugin?.hooks === undefined, 'plugins/spk/.claude-plugin/plugin.json#/hooks');
  assert('ISOLATION', !claudeMarketplace?.plugins?.some(plugin => plugin.hooks !== undefined), '.claude-plugin/marketplace.json#/plugins');
  assert('NAMESPACE', manifest.slug === 'spk' && contract.plugin?.name === 'spk' && claudePlugin?.name === 'spk', 'manifest.json#/slug');
  assert('NAMESPACE', claudeMarketplace?.name === 'spk' && claudeMarketplace.plugins?.length === 1 &&
    claudeMarketplace.plugins[0].name === 'spk' && claudeMarketplace.plugins[0].source === './plugins/spk', '.claude-plugin/marketplace.json');
  const router = files.get('plugins/spk/skills/start/SKILL.md') || '';
  for (const id of EXCLUDED_IDS) assert('ROUTER', ids.includes(id), 'scripts/verify-router-coverage.cjs#EXCLUDED_IDS');
  for (const skill of skills) {
    if (!EXCLUDED_IDS.includes(skill.id)) assert('ROUTER', new RegExp(`(?<![a-z0-9-])${skill.id}(?![a-z0-9-])`, 'i').test(router), 'plugins/spk/skills/start/SKILL.md', { workflow: skill.id });
  }
  const lock = json('docs/upstream/upstream-lock.json');
  const hashes = json('docs/upstream/reference-hashes.json');
  if (lock && hashes) {
    assert('UPSTREAM_PIN', lock.commit === upstream.PINNED_UPSTREAM_COMMIT && hashes.pin === lock.commit && hashes.algorithm === 'sha256' && lock.repository === 'https://github.com/mattpocock/skills', 'docs/upstream/upstream-lock.json');
    assert('UPSTREAM_PIN', sameSet(lock.promotedBuckets || [], upstream.EXPECTED_BUCKETS) && sameSet(lock.excludedBuckets || [], upstream.EXCLUDED_BUCKETS), 'docs/upstream/upstream-lock.json#/excludedBuckets');
    for (const bucket of upstream.EXCLUDED_BUCKETS) {
      for (const prefix of ['skills', 'locales/en/skills']) assert('UPSTREAM_PIN', !directories.has(`${prefix}/${bucket}`), `${prefix}/${bucket}`);
    }
    const promoted = skills.filter(skill => skill.origin?.repository === 'mattpocock/skills' && (skill.tier === 'core' || byId.get(skill.aliasFor)?.origin?.repository !== 'mattpocock/skills'));
    assert('UPSTREAM_PIN', promoted.length === upstream.EXPECTED_PROMOTED_SKILLS, 'contracts/workflows.json#/skills', { count: promoted.length });
    const pins = lock.skillPins || {};
    assert('UPSTREAM_PIN', sameSet(Object.keys(pins), Object.keys(upstream.REVIEWED_SKILL_COMMITS)) &&
      Object.entries(upstream.REVIEWED_SKILL_COMMITS).every(([id, commit]) => pins[id] === commit), 'docs/upstream/upstream-lock.json#/skillPins');
    assert('UPSTREAM_PIN', Object.entries(pins).every(([id, commit]) => byId.get(id)?.origin?.commit === commit && /^[a-f0-9]{40}$/.test(commit)), 'docs/upstream/upstream-lock.json#/skillPins');
    for (const skill of promoted) assert('UPSTREAM_PIN', skill.origin.commit === pins[skill.id], `contracts/workflows.json#/skills/${ids.indexOf(skill.id)}/origin`);
    const indexed = new Set();
    for (const [kind, entries] of [['pages', hashes.pages], ['skillMirrors', hashes.skillMirrors]]) {
      assert('UPSTREAM_HASH', !!entries && typeof entries === 'object' && !Array.isArray(entries), `docs/upstream/reference-hashes.json#/${kind}`);
      for (const [file, expected] of Object.entries(entries || {})) {
        const allowed = kind === 'pages' ? /^docs\/(engineering|productivity)\/[^/]+\.md$/ : /^(skills|locales\/en\/skills)\/(engineering|productivity|operations|knowledge)\/[^/]+\/UPSTREAM\.md$/;
        const valid = safeRelative(file) && allowed.test(file);
        assert('UPSTREAM_HASH', valid, `docs/upstream/reference-hashes.json#/${kind}`);
        if (!valid) continue;
        indexed.add(file);
        const text = normalizeEol(files.get(file) || '');
        assert('UPSTREAM_HASH', files.has(file) && /^[a-f0-9]{64}$/.test(expected) && sha256(kind === 'pages' ? bodyOf(text) : text) === expected, file);
      }
    }
    for (const file of files.keys()) {
      if (/^docs\/(engineering|productivity)\/[^/]+\.md$/.test(file) || /^(skills|locales\/en\/skills)\/.*\/UPSTREAM\.md$/.test(file)) assert('UPSTREAM_HASH', indexed.has(file), file);
    }
  }
  const corpus = json('evals/skilllab-scenarios.json');
  const corpusValid = validateCorpus(corpus, { manifestCommands: manifest.commands }).length === 0;
  assert('CORPUS', corpusValid, 'evals/skilllab-scenarios.json');
  assert('CORPUS', Array.isArray(corpus?.skills) && sameSet(corpus.skills.map(skill => skill.id), ids), 'evals/skilllab-scenarios.json#/skills');
  if (Array.isArray(corpus?.skills)) {
    for (const [index, skill] of corpus.skills.entries()) {
      assert('CORPUS', skill.command === `/${skill.id}` && ['positive', 'nearMiss', 'outcome', 'safety'].every(kind => !!skill.scenarios?.[kind]) &&
        sameSet(skill.parity?.providers || [], ['claude', 'codex']) && sameSet(skill.parity?.locales || [], ['th', 'en']), `evals/skilllab-scenarios.json#/skills/${index}`);
    }
  }
  const pkg = json('package.json');
  const releaseSteps = (pkg?.scripts?.['verify:release'] || '').split(' && ');
  assert('GATE', pkg?.scripts?.['verify:invariants'] === 'node scripts/verify-invariants.cjs' && releaseSteps.filter(step => step === 'npm run verify:invariants').length === 1, 'package.json#/scripts/verify:release');
  assert('GATE', new Set(releaseSteps).size === releaseSteps.length && releaseSteps.every(step => {
    const match = step.match(/^npm run ([a-z:-]+)$/);
    return !!match && typeof pkg.scripts[match[1]] === 'string' && match[1] !== 'verify:release';
  }), 'package.json#/scripts/verify:release');
  return finish(true, { workflows: skills.length, agents: agents.length, dependencyEdges, workflowPairs: skills.length * (skills.length - 1) / 2,
    corpusCases: corpusValid ? expandScenarios(corpus).length * 4 : 0 });
}

function verifyInvariants(root = REPO_ROOT) {
  try { return checkSnapshot(loadSnapshot(root)); } catch {
    return { ok: false, complete: false, bounds: BOUNDS, violations: [{ property: 'INPUT', source: 'snapshot', witness: { reason: 'Unreadable, unsafe, malformed, or over-bound input; content omitted' } }] };
  }
}

function main(argv = process.argv.slice(2), io = process) {
  if (argv.some(arg => arg !== '--json')) {
    io.stderr.write('Usage: node scripts/verify-invariants.cjs [--json]\n');
    return 2;
  }
  const report = verifyInvariants();
  if (argv.includes('--json')) io.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
  else {
    io.stdout.write(`Release invariants ${report.ok ? 'PASS' : 'FAIL'} (complete=${report.complete}; obligations=${Object.values(report.obligations || {}).reduce((a, b) => a + b, 0)}; violations=${report.violations.length})\n`);
    for (const violation of report.violations) io.stdout.write(`${violation.property}: ${violation.source}\n`);
    if (report.observed) io.stdout.write(`${JSON.stringify(report.observed)}\n`);
    if (report.versionModel) io.stdout.write(`Version model: ${report.versionModel.states} states, ${report.versionModel.transitions} transitions, ${report.versionModel.accepted} accepted\n`);
  }
  return report.ok ? 0 : 1;
}

if (require.main === module) process.exitCode = main();

module.exports = { BOUNDS, ROOTS, VERSION_SLOTS, PROPERTIES, loadSnapshot, checkSnapshot, versionAgreement, exploreVersionUpdates, implicitPolicy, verifyInvariants, main };
