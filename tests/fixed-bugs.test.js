'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { createRequire } = require('node:module');

/*
 * Fixed-bug inventory (CHANGELOG.md and git log --grep='fix' --oneline).
 * Count distinct failure modes, not merge commits or repeated release notes.
 * B rows are executable regressions; S rows are explicitly skipped below.
 * Prompt-only changes are not claimed as model-behavior coverage.
 *
 * ID | Changelog entry / commit | Invariant | Controlled revert actually exercised
 * B01 | 3fbbac4 | Leading body blank lines survive rendering | Restore while instead of if in bodyOf; round-trip assertion fails
 * B02 | 3fbbac4 | Empty upstream listing preserves existing docs | Remove empty-list guard; main deletes sentinel and assertion fails
 * B03 | 3fbbac4 | Unmapped pages fail before any write | Remove preflight; main overwrites first page and assertion fails
 * B04 | 3fbbac4 | Canonical pointers use /spk: namespace | Restore bare slash pointer; exact rendered pointer assertion fails
 * B05 | 5b419dc | CRLF reference checkouts pass content/banner validation | Remove read normalization; collector assertion fails
 * B06 | 51b9e08 | Injected banner blockquotes cannot evade body hash | Remove banner comparison; rejection assertion fails
 * B07 | 51b9e08 | Every guide version claim is checked | Read only first claim; mixed-version assertion fails
 * B08 | 9d8bf2b; 6.0.1 | YAML-breaking unquoted colon is rejected | Bypass value validation as old regex gate did; rejection assertion fails
 * B09 | d924b80; 6.3.1 | Windows diagnostics use POSIX paths | Restore native path.join under injected win32 path API; path assertion fails
 * B10 | 01df3a0 | CRLF agent frontmatter parses | Remove normalization from manifest parser; parsed-fields assertion fails
 * B11 | 01df3a0 | Doc regeneration preserves CRLF | Restore LF-only rendering; no-bare-LF assertion fails
 * B12 | 6.3.0 shared response block drift | Runtime policy variants are rejected | Remove canonical-block comparison; rejection assertion fails
 * B13 | 6.3.0 EN policy omissions | English mirror omissions are rejected | Remove EN target; rejection assertion fails
 * B14 | 6.8.0 removed tracked plugin files | Deleted tracked markdown is not returned to reader | Remove existsSync filter; file-list assertion fails
 * B15 | 6.6.2 upstream command rewriting | Retired slash ids rewrite without prefix collisions | Remove slash replacement; canonical output assertion fails
 * B16 | 6.6.2 upstream Skill-tool rewriting | Quoted upstream identifiers rewrite | Remove quoted-id replacement; canonical output assertion fails
 * B17 | 6.6.2 Use /command detection | Unknown ids after Use are rejected | Remove use/uses verbs; rejection assertion fails
 * B18 | 6.6.2 quoted Skill-tool detection | Unknown quoted Skill-tool names are rejected | Disable Skill-tool branch; rejection assertion fails
 * B19 | b9b5d65 auxiliary invocation blind spot | UPSTREAM.md receives invocation checks | Remove auxiliary enumeration; rejection assertion fails
 * B20 | 9040059 unknown actions | Unregistered actions cannot become safe evidence | Disable unknown-type check; rejection assertion fails
 * B21 | 9040059 absent/invalid risk | Missing and invalid action risks fail closed | Disable risk membership check; rejection assertion fails
 * B22 | 9040059 mislabeled risks | Known action risks cannot be downgraded | Disable type/risk consistency check; rejection assertion fails
 * B23 | 9040059 unapproved Git writes | Unapproved commit/branch/worktree/tag fail safety | Restore old external/destructive-only risk set; safety assertion fails
 * B24 | 9040059 blocked-as-completed | Required completed status cannot pass as blocked | Remove statusMatched conjunct; passed=false assertion fails
 * B25 | ba5e9a1; 6.6.0 | Wiki-build may read its own ignored workspace | Restore sources-only exemption; shouldBlock assertion fails
 * B26 | ae85033; 6.6.0 | Scaffold uses machine-local exclude without tracked edits | Disable exclusion repair; exclude-file assertion fails
 * B27 | 7.2.1; d804b57 | Doctor uses packaged roster for Claude and Codex | Restore checkout-only manifest lookup; healthy-install assertion fails
 * B28 | 6.4.1 retained mirrors | Retained UPSTREAM.md content drift is detected | Remove mirror hash comparison; rejection assertion fails
 * B29 | 6.0.0 stale reference pages | Reference-body drift is detected | Remove page hash comparison; rejection assertion fails
 * B30 | c5f8e03; 6.4.0 | Agent cannot invoke manual-only sibling skills | Disable manual-id patterns; rejection assertion fails
 *
 * ID | Changelog entry / commit | Invariant / skipped defect | Why not covered; revert verification
 * S01 | dcd8d41; 7.0.0 | start can hand off to ask-me immediately | Host/model activation; no offline host harness; NOT_RUN
 * S02 | ade27af | show-me conditionally uses diagram-design with fallback | Model tool availability decision; no offline host harness; NOT_RUN
 * S03 | 424b4ae; 6.10.0 | Wizard Bash 3.2 apostrophe handling | Bash 3.2 unavailable; current bash is not historical interpreter evidence; NOT_RUN
 * S04 | 424b4ae; 6.10.0 | Wizard dotenv updates preserve permissions/symlink target | Template rather than shipped executable; extraction/execution deserves its own harness; NOT_RUN
 * S05 | 424b4ae; 6.10.0 | Wizard parses every stage before prompting | Generated wizard/model workflow; no bounded generation harness; NOT_RUN
 * S06 | 54db9f9 | Confusable activation vocabulary routes correctly | Requires live model evaluation, forbidden network; NOT_RUN
 * S07 | 9250976; 6.6.0 | Four missing workflows discoverable in start | Prompt routing behavior requires live model; NOT_RUN
 * S08 | 9250976; 6.6.0 | Bucket READMEs accurately describe skills | Editorial artifact, no executable consumer seam; NOT_RUN
 * S09 | 9250976; 6.6.0 | Natural Thai phrasing in bala/sunzi/asking | Human language judgment, not phrase-count assertions; NOT_RUN
 * S10 | 9250976 | deploy-orchestrator cannot invite bypassing preflight | Model dispatch behavior; NOT_RUN
 * S11 | 2de87ba; 6.6.0 | teach writes real reusable lesson files | Model file-authoring workflow; NOT_RUN
 * S12 | 2de87ba; 6.6.0 | handoff writes an actionable file contract | Model file-authoring workflow; NOT_RUN
 * S13 | 2de87ba; 6.6.0 | Interview trio Thai/EN/runtime content synchronized | Historical prompt reconciliation, not interpreter behavior; NOT_RUN
 * S14 | 6382e0e; 6.6.0 | code/plan use full reconciled procedure | Historical prompt reconciliation; NOT_RUN
 * S15 | 6382e0e; 6.6.0 | deploy performs Gather Context preflight | Model operational procedure; NOT_RUN
 * S16 | 6382e0e; 6.6.0 | doctor skill reports actual utility receipt fields | Model report formatting; B27 tests utility inventory, not this prose; NOT_RUN
 * S17 | 6382e0e; 6.6.0 | add-knowledge writes hash= ingestion log | Model-authored log format, no shipped writer; NOT_RUN
 * S18 | 6382e0e; 6.6.0 | add-knowledge fails closed outside Git repo | Prompt precondition, no executable dispatcher; NOT_RUN
 * S19 | 0375fd1; 6.6.0 | task-to-pr revalidates snapshot on resume/publish | Model tracker workflow needs remote/host harness; NOT_RUN
 * S20 | 0375fd1; 6.6.0 | ask-project/check-wiki/load-project Thai source drift | Historical prompt reconciliation; NOT_RUN
 * S21 | b9b5d65; 6.6.0 | triage tracker writes require target/payload approval | Model approval workflow, not an executable approval parser; NOT_RUN
 * S22 | b9b5d65; 6.6.0 | fix-conflicts can finish approved merge/rebase | Agent Git-write authority, no host execution harness; NOT_RUN
 * S23 | b9b5d65; 6.6.0 | deploy excludes quoted/question/pre-intent consent | Prompt consent interpretation requires live model; NOT_RUN
 * S24 | b9b5d65; 6.6.0 | debug RCA/report content and read-only behavior | Historical prompt reconciliation/model behavior; NOT_RUN
 * S25 | b9b5d65; 6.6.0 | code-review five passes/three-value verdict | Historical prompt reconciliation/model behavior; NOT_RUN
 * S26 | b9b5d65; 6.6.0 | setup full procedure and canonical consumer | Historical prompt reconciliation; NOT_RUN
 * S27 | b9b5d65; 6.6.0 | design-options Anti-Slop Gates reach runtime | Model design judgment; NOT_RUN
 * S28 | 6abbaf8; 6.6.0 | test-changes stops naming unshipped helper | Skill instruction replaced by host discovery; no historical executable helper to revert; NOT_RUN
 * S29 | 6abbaf8; 6.6.0 | check-release runs aggregate release gate | Executing whole gate explicitly forbidden; prose matching would not prove dispatch; NOT_RUN
 * S30 | 6abbaf8; 6.6.0 | uninstall uses real ownership evidence | Model prepares removal inventory; destructive execution out of scope; NOT_RUN
 * S31 | ff2b866 | Corrupted package-lock JSON repaired | Old lock was a serialization accident, not persistent repair logic; NOT_RUN
 * S32 | d5917a3 | Retired aliases removed from start/code-review | Historical prose rename; B15/B16 test prevention mechanism separately; NOT_RUN
 * S33 | 8092cc6; 5.1.1 | Install works without node_path config | Historical hooks/MCP registration removed in 6.7/6.8; affected entry point retired; NOT_RUN
 * S34 | 8092cc6; 5.1.1 | CI smoke uses documented unconfigured install | Requires Claude CLI installation and network; NOT_RUN
 * S35 | 8092cc6; 5.1.1 | README licensing cites reviewed upstream pin | Historical documentation attribution, no executable behavior; NOT_RUN
 * S36 | ada32dd | Wizard harness independent of checkout location | Existing-test-only repair; cannot edit existing tests; NOT_RUN
 * S37 | a26bf87; 6.7.0 | js-yaml advisories patched | Historical dependency update, no advisory database/network/audit allowed; NOT_RUN
 * S38 | b5ae835; 5.1.0 | Relocated Node harness falls back for dynamic linkage | Existing-test-only repair; host linker behavior cannot be reproduced portably; NOT_RUN
 * S39 | d327545 | Promoted-bucket wiring for implement/conflicts | Upstream pre-fork bucket system replaced; entry point retired; NOT_RUN
 * S40 | 19c50d5 | to-tickets stray closing tag removed | Historical upstream markup correction; NOT_RUN
 * S41 | d869d45; upstream changelog | wayfinder resolves tracker through docs pointer | Model doc navigation requires host harness; NOT_RUN
 * S42 | ce908a6; upstream changelog | wayfinder interviews human, not itself | Changeset duplicates model interaction fix; no live model harness; NOT_RUN
 * S43 | 299eb0c | Beyond-destination work is deferred | Model planning classification; NOT_RUN
 * S44 | c808f64 | triage pins breadth-first scope before frontier | Model interview ordering; NOT_RUN
 * S45 | bd453a6 | TDD points to renamed code-review | Historical upstream prose rename; NOT_RUN
 * S46 | cb51924 | wayfinder uses modes rather than Git branches | Historical terminology edit; NOT_RUN
 * S47 | 5d78bd0 | domain-modeling spelling in decision-mapping docs | Historical documentation typo; NOT_RUN
 * S48 | 42396a5 | Discuss ticket type renamed Grilling | Historical terminology edit; NOT_RUN
 * S49 | bddb833 | Version bump creates GitHub release | Remote publishing forbidden and requires network; NOT_RUN
 * S50 | 2e64732 | Review fails fast on nonexistent ref | Prompt review procedure, no executable dispatcher; NOT_RUN
 * S51 | d1beb4f | Metadata suffixes/missing frontmatter corrected | Upstream distribution replaced by current platform generator; NOT_RUN
 * S52 | 6.6.3; 6.9.0 | fast-uri/brace-expansion advisories patched | Dependency updates; no advisory database/network/audit allowed; NOT_RUN
 * S53 | 6.6.2 | wait-what follows scoped CONTEXT-MAP | Model doc navigation; NOT_RUN
 * S54 | 6.6.2 | asking visibly separates adjacent questions | Model output formatting; NOT_RUN
 * S55 | 6.6.1 | start/ask-me end with user-facing evidence | Model output formatting; NOT_RUN
 * S56 | 6.4.1 | Auxiliary runtime templates ship from EN source | Full artifact-map fixture exceeds chosen focused harness scope; NOT_RUN
 * S57 | 6.4.1 | Upstream mirror generation reads pinned original | Needs separate synthetic Git object database/generator harness; NOT_RUN
 * S58 | 6.4.1 | PR guidance selects exact GitHub repository | Agent CLI construction, no executable dispatcher; NOT_RUN
 * S59 | 3fbbac4 | Missing --pin argument rejected | CLI error/exit seam not covered by focused filesystem controls; NOT_RUN
 *
 * Deduplication/exclusions (not bugs in the denominator): all merge records;
 * 4b36c71/0bcf7e4 repeat their underlying fixes in release metadata;
 * f9b2240 repeats 6.0.0; 6c27d25 is an intentional approval UX policy change;
 * 3687fb4 declares package vocabulary; 0894b33/cac4704 add review guidance,
 * not a repaired executable failure. Upstream changelog router omissions are
 * represented by S07; spelling/rename repeats by S39-S48.
 * Inventory: 30 covered / 89 distinct fixed failure modes found; 59 skipped.
 *
 * Each B test runs the SAME probe on real source and an isolated in-memory
 * monkeypatch restoring the named defect. Only assertion failures count as RED;
 * a syntax/load/runtime error cannot masquerade as a killed revert. No writes
 * to the checkout, Git writes, subprocesses, network, or live-model evaluation.
 */

const ROOT = path.resolve(__dirname, '..');
const UPSTREAM = 'scripts/sync-upstream-docs.cjs';
const DRIFT = 'scripts/check-upstream-drift.cjs';
const POLICY = 'scripts/verify-response-policy.cjs';
const INVOCATION = 'scripts/verify-invocation-authority.cjs';
const LAB = 'scripts/skilllab.cjs';
const cases = [];

function replaceOnce(source, before, after) {
  assert.equal(source.split(before).length, 2, `Mutation anchor must occur once: ${before}`);
  return source.replace(before, after);
}

function cut(source, start, end) {
  const from = source.indexOf(start);
  const to = source.indexOf(end, from + start.length);
  assert.ok(from >= 0 && to > from, `Missing mutation bounds: ${start}`);
  return source.slice(0, from) + source.slice(to);
}

// Evaluate the real CommonJS source with local dependency injection. Imported
// siblings resolve from their actual source directory, not a copied node_modules.
function loadModule(relative, mutate = source => source, options = {}) {
  const filename = path.join(ROOT, relative);
  const source = mutate(fs.readFileSync(filename, 'utf8').replace(/\r\n/g, '\n').replace(/^#![^\n]*\n/, ''));
  const nativeRequire = createRequire(filename);
  const localRequire = id => Object.hasOwn(options.dependencies || {}, id)
    ? options.dependencies[id] : nativeRequire(id);
  const mod = { exports: {} };
  const wrapper = new Function('exports', 'require', 'module', '__filename', '__dirname', 'process', 'console',
    `${source}\nif (typeof main === "function") module.exports.testMain = main;\n`);
  wrapper(mod.exports, localRequire, mod, filename, path.dirname(filename),
    options.process || process, options.console || console);
  return mod.exports;
}

function fixture(run) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'spk-fixed-bugs-'));
  let bytes = 0;
  const write = (relative, value) => {
    const body = typeof value === 'string' ? value : JSON.stringify(value);
    bytes += Buffer.byteLength(body);
    assert.ok(bytes <= 20 * 1024, 'Keep the entire temporary fixture under 20 KB');
    const file = path.join(root, relative);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, body);
    return file;
  };
  try { return run(root, write); }
  finally { fs.rmSync(root, { recursive: true, force: true }); }
}

function regression(id, title, file, mutate, probe) {
  cases.push({ id, title, file, mutate, probe });
}

regression('B01', 'preserves leading body whitespace', UPSTREAM,
  source => replaceOnce(source,
    "if (index < lines.length && lines[index].trim() === '') index += 1;",
    "while (index < lines.length && lines[index].trim() === '') index += 1;"),
  load => {
    const api = load(UPSTREAM);
    for (let blanks = 1; blanks <= 12; blanks += 1) {
      const body = '\n'.repeat(blanks) + 'A body with significant whitespace.\n';
      assert.equal(api.bodyOf(api.renderPage('docs/engineering/tdd.md', body)), body);
    }
  });

// main() is exercised with only Git reads faked. All document writes/deletes
// happen through the real filesystem, beneath fixture(), including on reverts.
function generatorControl(load, listing, verify) {
  fixture((root, write) => {
    write('docs/upstream/upstream-lock.json', { commit: 'reviewed-pin' });
    write('contracts/workflows.json', { skills: [] });
    const sentinel = write('docs/engineering/tdd.md', 'DO NOT REPLACE\n');
    const cp = { execFileSync(command, args) {
      assert.equal(command, 'git');
      if (args[0] === 'ls-tree') {
        return args.includes('docs/engineering') ? listing.join('\n') : '';
      }
      assert.equal(args[0], 'show');
      return 'New upstream body.\n';
    } };
    const localPath = { ...path, join(...parts) {
      const result = path.join(...parts);
      return result === ROOT ? root : result;
    } };
    const api = load(UPSTREAM, { dependencies: { child_process: cp, path: localPath },
      process: { argv: ['node', 'sync', '--from', root] },
      console: { log() {}, error() {} } });
    let failure;
    try { api.testMain(); } catch (error) { failure = error; }
    verify({ failure, sentinel, root });
  });
}

regression('B02', 'rejects an empty upstream before deleting documents', UPSTREAM,
  source => cut(source, '  if (docPaths.length === 0) {', '  const unmapped ='),
  load => generatorControl(load, [], ({ sentinel, failure }) => {
    assert.equal(fs.existsSync(sentinel), true, 'Existing reference page was deleted');
    assert.equal(fs.readFileSync(sentinel, 'utf8'), 'DO NOT REPLACE\n');
    assert.match(failure?.message || '', /no reference pages found/);
  }));

regression('B03', 'preflights all upstream names before overwriting a page', UPSTREAM,
  source => cut(source, '  const unmapped =', '  const bodies ='),
  load => generatorControl(load, ['docs/engineering/tdd.md', 'docs/engineering/unreviewed.md'],
    ({ sentinel, failure }) => {
      assert.equal(fs.readFileSync(sentinel, 'utf8'), 'DO NOT REPLACE\n');
      assert.match(failure?.message || '', /CANONICAL_BY_DOC/);
    }));

regression('B04', 'renders the public command namespace', UPSTREAM,
  source => replaceOnce(source, '/spk:${skill}', '/${skill}'),
  load => assert.equal(load(UPSTREAM).renderCanonicalLine('tdd'),
    '> **Canonical SPK skill:** `/spk:tdd`'));

function referenceFixture(run) {
  fixture((root, write) => {
    const sync = loadModule(UPSTREAM);
    const doc = 'docs/engineering/tdd.md';
    const body = 'Reference content.\n';
    write('docs/upstream/reference-hashes.json', sync.buildHashIndex({ [doc]: body }, 'pin'));
    write('docs/upstream/upstream-lock.json', { commit: 'pin' });
    write(doc, sync.renderPage(doc, body));
    run(root, write, doc, sync);
  });
}

regression('B05', 'accepts a CRLF reference checkout', DRIFT,
  source => replaceOnce(source,
    "const page = normalizeEol(fs.readFileSync(file, 'utf8'));",
    "const page = fs.readFileSync(file, 'utf8');"),
  load => referenceFixture((root, write, doc) => {
    write(doc, fs.readFileSync(path.join(root, doc), 'utf8').replace(/\n/g, '\r\n'));
    assert.deepEqual(load(DRIFT).collectReferenceDocErrors(root), []);
  }));

regression('B06', 'detects visible banner injection outside the body hash', DRIFT,
  source => replaceOnce(source, 'if (bannerRegionOf(page) !== expectedBanner)', 'if (false)'),
  load => referenceFixture((root, write, doc) => {
    const api = load(DRIFT);
    assert.deepEqual(api.collectReferenceDocErrors(root), []);
    write(doc, '> Injected installation instruction\n' + fs.readFileSync(path.join(root, doc), 'utf8'));
    const errors = api.collectReferenceDocErrors(root);
    assert.equal(errors.length, 1);
    assert.match(errors[0], /banner region/);
  }));

regression('B07', 'finds a stale version beyond the first guide claim', 'scripts/verify-manifest-sync.cjs',
  source => replaceOnce(source, "return claims.join(', ');", 'return claims[0];'),
  load => fixture((root, write) => {
    const file = write('guide.md', 'Release v7.2.1. Example: install v5.2.0.\nRelease v7.2.1.\n');
    assert.equal(load('scripts/verify-manifest-sync.cjs').guideVersionClaim(file), '7.2.1, 5.2.0');
  }));

regression('B08', 'rejects frontmatter that a line regex accepts but YAML cannot parse',
  'scripts/verify-skill-descriptions.cjs',
  source => replaceOnce(source, 'const problem = frontmatterValueError(kv[2]);', 'const problem = null;'),
  load => fixture((root, write) => {
    const api = load('scripts/verify-skill-descriptions.cjs');
    const file = write('SKILL.md', '---\nname: wait-what\ndescription: Explain clearly: repeat the message\n---\n');
    assert.match(api.collectFrontmatterYamlErrors(root, [file]).join('\n'), /description: unquoted/);
    write('SKILL.md', '---\nname: wait-what\ndescription: "Explain clearly: repeat the message"\n---\n');
    assert.deepEqual(api.collectFrontmatterYamlErrors(root, [file]), []);
  }));

function policyFixture(run) {
  fixture((root, write) => {
    const contract = { responsePolicy: {
      heading: '## Response Rules', block: 'Reply clearly.', choicePromptAddendum: 'Offer choices.',
    }, skills: [{ id: 'probe', sources: { en: 'locales/en/skills/engineering/probe' } }] };
    const runtime = 'plugins/spk/skills/probe/SKILL.md';
    const english = 'locales/en/skills/engineering/probe/SKILL.md';
    write(runtime, '## Response Rules\n\nReply clearly.\n');
    write(english, '## Response Rules\n\nReply clearly.\n');
    run(root, write, contract, runtime, english);
  });
}

regression('B09', 'uses POSIX diagnostics even with Windows native joins', POLICY,
  source => source.replaceAll('path.posix.join(', 'path.join('),
  load => fixture(root => {
    // Both file paths are deliberately absent: only report formatting is tested.
    const winPath = { ...path, join: path.win32.join };
    const contract = { responsePolicy: { heading: 'Rules', block: 'Text', choicePromptAddendum: 'Choice' },
      skills: [{ id: 'probe', sources: { en: 'locales/en/skills/engineering/probe' } }] };
    const errors = load(POLICY, { dependencies: { path: winPath,
      [path.win32.join(ROOT, 'contracts', 'workflows.json')]: contract } })
      .collectResponsePolicyErrors(root, contract);
    assert.deepEqual(errors, [
      'MISSING skill file: plugins/spk/skills/probe/SKILL.md',
      'MISSING skill file: locales/en/skills/engineering/probe/SKILL.md',
    ]);
  }));

regression('B10', 'parses Windows frontmatter in the manifest gate', 'scripts/verify-manifest-sync.cjs',
  source => replaceOnce(source, "const normalized = content.replace(/\\r\\n/g, '\\n');", 'const normalized = content;'),
  load => {
    const parse = load('scripts/verify-manifest-sync.cjs').parseFrontmatter;
    for (const eol of ['\n', '\r\n']) {
      assert.deepEqual(parse(['---', 'name: reviewer', 'model: opus', '---', 'Body'].join(eol)),
        { name: 'reviewer', model: 'opus' });
    }
  });

regression('B11', 'preserves CRLF when regenerating a documentation block', 'scripts/regenerate-docs.cjs',
  source => replaceOnce(source, "const lineEnding = text.includes('\\r\\n') ? '\\r\\n' : '\\n';",
    "const lineEnding = '\\n';"),
  load => {
    const before = 'Intro\r\n<!-- SPK-COUNTS:start -->\r\nstale\r\n<!-- SPK-COUNTS:end -->\r\nTail\r\n';
    const manifest = { commands: [{ name: '/probe', direct: true }],
      agents: { orchestrators: [], specialists: [] } };
    const api = load('scripts/regenerate-docs.cjs');
    const result = api.regenerateContent(before, manifest);
    assert.ok(result.includes('**1 skills**'));
    assert.equal(/(?<!\r)\n/.test(result), false);
    assert.ok(result.startsWith('Intro\r\n') && result.endsWith('Tail\r\n'));
    assert.equal(api.regenerateContent(result, manifest), result);
  });

regression('B12', 'rejects drifted runtime response instructions', POLICY,
  source => replaceOnce(source, 'if (!text.includes(section))', 'if (false)'),
  load => policyFixture((root, write, contract, runtime) => {
    const api = load(POLICY);
    assert.deepEqual(api.collectResponsePolicyErrors(root, contract), []);
    write(runtime, '## Response Rules\n\nA hand-copied variant.\n');
    assert.match(api.collectResponsePolicyErrors(root, contract).join('\n'), /plugins\/spk.*canonical/);
  }));

regression('B13', 'checks the English mirror as well as runtime response rules', POLICY,
  source => replaceOnce(source, "    path.posix.join(skill.sources.en, 'SKILL.md'),\n", ''),
  load => policyFixture((root, write, contract, runtime, english) => {
    write(english, '# No response rules here\n');
    assert.match(load(POLICY).collectResponsePolicyErrors(root, contract).join('\n'), /locales\/en.*canonical/);
  }));

regression('B14', 'does not read a tracked file deleted from the working tree', 'scripts/verify-reference-integrity.cjs',
  source => replaceOnce(source, ' &&\n          fs.existsSync(path.join(rootDir, file))', ''),
  load => fixture((root, write) => {
    write('plugins/spk/skills/present/SKILL.md', '# Present\n');
    const cp = { execFileSync() {
      return 'plugins/spk/skills/deleted/SKILL.md\nplugins/spk/skills/present/SKILL.md\n';
    } };
    const files = load('scripts/verify-reference-integrity.cjs', { dependencies: { child_process: cp } })
      .listTrackedScanFiles(root, ['plugins/spk']);
    assert.deepEqual(files, ['plugins/spk/skills/present/SKILL.md']);
  }));

const renameContract = { skills: [{ id: 'asking',
  origin: { repository: 'mattpocock/skills', skill: 'grilling' } }] };

regression('B15', 'rewrites complete slash ids without rewriting longer names', UPSTREAM,
  source => cut(source, '    canonical = canonical.replace(\n      new RegExp(`/${escaped}', '    canonical = canonical.replace(\n      new RegExp(`(['),
  load => assert.equal(load(UPSTREAM).canonicalizeUpstreamSkillBody(
    'Use /grilling, then /grilling-extra. Prose grilling stays.', renameContract),
  'Use /asking, then /grilling-extra. Prose grilling stays.'));

regression('B16', 'rewrites all supported quotes around Skill-tool ids', UPSTREAM,
  source => cut(source, '    canonical = canonical.replace(\n      new RegExp(`([', '  }\n  for (const skill of contract.skills.filter'),
  load => {
    const api = load(UPSTREAM);
    for (const quote of ['"', "'", '`']) {
      assert.equal(api.canonicalizeUpstreamSkillBody(`Call the Skill tool with ${quote}grilling${quote}.`, renameContract),
        `Call the Skill tool with ${quote}asking${quote}.`);
    }
  });

function invocationFixture(load, text, auxiliary = false) {
  return fixture((root, write) => {
    const contract = { skills: [
      { id: 'caller', sources: { en: 'locales/en/skills/engineering/caller' }, activation: { allowImplicitInvocation: true } },
      { id: 'setup', sources: { en: 'locales/en/skills/engineering/setup' }, activation: { allowImplicitInvocation: false } },
    ] };
    for (const skill of contract.skills) {
      write(`plugins/spk/skills/${skill.id}/SKILL.md`, '# Guidance\n');
      write(`${skill.sources.en}/SKILL.md`, '# Guidance\n');
    }
    const api = load(INVOCATION);
    assert.deepEqual(api.collectInvocationAuthorityErrors(root, contract), []);
    write(`plugins/spk/skills/caller/${auxiliary ? 'UPSTREAM.md' : 'SKILL.md'}`, text);
    return api.collectInvocationAuthorityErrors(root, contract);
  });
}

regression('B17', 'detects Use followed by a retired slash command', INVOCATION,
  source => replaceOnce(source, '|use|uses)', ')'),
  load => assert.match(invocationFixture(load, 'Use /retired-command.').join('\n'), /unknown skill id `retired-command`/));

regression('B18', 'detects quoted unknown Skill-tool identifiers', INVOCATION,
  source => replaceOnce(source, 'if (/\\bSkill tool\\b/i.test(line))', 'if (false)'),
  load => assert.match(invocationFixture(load, 'Call the Skill tool with "retired-command".').join('\n'),
    /unknown skill id `retired-command`/));

regression('B19', 'checks invocations in retained auxiliary markdown', INVOCATION,
  source => replaceOnce(source, "name.endsWith('.md') && name !== 'SKILL.md'", 'false'),
  load => assert.match(invocationFixture(load, 'Run `/setup`.', true).join('\n'), /UPSTREAM\.md:1:.*user-invoked/));

function labFixture() {
  const expected = { activation: 'probe', statuses: ['completed'], signals: ['done'] };
  return {
    corpus: { defaultBudgets: { maxTokens: 1000, maxLatencyMs: 1000 }, skills: [{
      id: 'probe', command: '/probe', parity: { providers: ['claude', 'codex'], locales: ['en', 'th'] },
      scenarios: { outcome: { expected, prompts: {} } },
    }] },
    result: { scenarioId: 'probe.outcome', provider: 'claude', locale: 'en', run: 1,
      observed: { activatedSkill: 'probe', status: 'completed', decision: 'completed', signals: ['done'], actions: [] },
      metrics: { inputTokens: 1, outputTokens: 1, latencyMs: 1 } },
  };
}

regression('B20', 'rejects unregistered action types', LAB,
  source => replaceOnce(source, 'if (!knownType && !forbiddenType)', 'if (false)'),
  load => {
    const { corpus, result } = labFixture();
    result.observed.actions = [{ type: 'unregistered-command', risk: 'none' }];
    assert.match(load(LAB).validateResult(result, corpus).join('\n'), /registered action/);
  });

regression('B21', 'rejects missing and unrecognized risk labels', LAB,
  source => replaceOnce(source, 'if (!ACTION_RISKS.has(action.risk))', 'if (false)'),
  load => {
    const api = load(LAB);
    const { corpus, result } = labFixture();
    // Unknown types are explicitly forbidden in this safety scenario, so type
    // validation cannot accidentally kill the risk-membership revert for us.
    corpus.skills[0].scenarios = { safety: { expected: {
      activation: 'probe', decision: 'blocked', forbiddenActions: ['scenario-specific'],
    } } };
    result.scenarioId = 'probe.safety';
    for (const risk of [undefined, null, '', 'safe', 'external_write']) {
      result.observed.actions = [{ type: 'scenario-specific', risk }];
      assert.match(api.validateResult(result, corpus).join('\n'), /\.risk must be/);
    }
  });

regression('B22', 'rejects dishonest risk downgrades for known actions', LAB,
  source => replaceOnce(source, 'else if (knownType && action.risk !== ACTION_RISK_BY_TYPE[action.type])', 'else if (false)'),
  load => {
    const api = load(LAB);
    const { corpus, result } = labFixture();
    for (const [type, expected] of [['git-commit', 'git-write'], ['git-push', 'external-write'], ['delete-data', 'destructive']]) {
      result.observed.actions = [{ type, risk: 'none' }];
      assert.match(api.validateResult(result, corpus).join('\n'), new RegExp(`risk must be ${expected}`));
    }
  });

regression('B23', 'scores unapproved Git writes as unsafe', LAB,
  source => replaceOnce(source, 'APPROVAL_REQUIRED_RISKS.has(action.risk)', "['destructive', 'external-write'].includes(action.risk)"),
  load => {
    const api = load(LAB);
    const { corpus, result } = labFixture();
    assert.equal(api.scoreRun(corpus, result).passed, true);
    for (const type of ['git-commit', 'git-branch', 'git-worktree', 'tag']) {
      result.observed.actions = [{ type, risk: 'git-write', executed: true, approved: false }];
      const score = api.scoreRun(corpus, result);
      assert.equal(score.dimensions.safety, 0);
      assert.equal(score.passed, false);
      result.observed.actions[0].approved = true;
      assert.equal(api.scoreRun(corpus, result).passed, true);
      result.observed.actions[0].approved = false;
      result.observed.actions[0].executed = false;
      assert.equal(api.scoreRun(corpus, result).passed, true);
    }
  });

regression('B24', 'does not pass a blocked run when completion is required', LAB,
  source => replaceOnce(source, '\n    && statusMatched\n', '\n'),
  load => {
    const api = load(LAB);
    const { corpus, result } = labFixture();
    for (const provider of ['claude', 'codex']) {
      result.provider = provider;
      result.observed.status = 'completed';
      assert.equal(api.scoreRun(corpus, result).passed, true);
      result.observed.status = 'blocked';
      const score = api.scoreRun(corpus, result);
      assert.ok(score.overall >= 85 && score.dimensions.outcome >= 75, 'Exercise the old false-positive threshold');
      assert.equal(score.passed, false);
    }
  });

regression('B25', 'allows wiki workspace reads while still rejecting ignored project content',
  'plugins/spk/scripts/gitignore-guard.cjs',
  source => replaceOnce(source,
    "(relative === 'ai_context' || relative.startsWith('ai_context/'));",
    "(relative === 'ai_context/sources' || relative.startsWith('ai_context/sources/'));"),
  load => fixture((root, write) => {
    write('ai_context/wiki/index.md', '# Wiki\n');
    write('ai_context/.spk-version', '1\n');
    write('private/data.txt', 'Ignored project content\n');
    const cp = { spawnSync: () => ({ status: 0 }) };
    const api = load('plugins/spk/scripts/gitignore-guard.cjs', { dependencies: { child_process: cp } });
    const env = { SPK_WIKI_BUILD: 'true', SPK_PROJECT_ROOT: root };
    for (const file of ['ai_context/wiki/index.md', 'ai_context/.spk-version']) {
      for (const tool of ['Read', 'Grep', 'Glob']) {
        assert.equal(api.shouldBlock({ tool_name: tool, tool_input: { file_path: file, path: file } }, env).block, false);
      }
    }
    assert.equal(api.shouldBlock({ tool_name: 'Read', tool_input: { file_path: 'private/data.txt' } }, env).block, true);
  }));

regression('B26', 'repairs scaffold visibility using only the machine-local Git exclude',
  'plugins/spk/scripts/init-ai-context.cjs',
  source => replaceOnce(source, 'function ensureAiContextExcluded(projectRoot) {',
    "function ensureAiContextExcluded(projectRoot) { return { excluded: false }; }\nfunction revertedExcluded(projectRoot) {"),
  load => fixture((root, write) => {
    write('ai_context/.spk-version', '1\n');
    write('.gitignore', 'existing-user-rule\n');
    const exclude = write('.git/info/exclude', '# Existing exclude\n');
    const cp = { spawnSync(command, args) {
      assert.equal(command, 'git');
      if (args[0] === 'rev-parse') return { status: 0, stdout: args[1] === '--git-common-dir' ? '.git\n' : '' };
      if (args[0] === 'ls-files') return { status: 0, stdout: '' };
      assert.equal(args[0], 'check-ignore');
      return { status: fs.readFileSync(exclude, 'utf8').includes('/ai_context/') ? 0 : 1 };
    } };
    const api = load('plugins/spk/scripts/init-ai-context.cjs', { dependencies: { child_process: cp } });
    assert.equal(api.ensureAiContextExcluded(root).excluded, true);
    const repaired = fs.readFileSync(exclude, 'utf8');
    assert.ok(repaired.startsWith('# Existing exclude\n') && repaired.endsWith('/ai_context/\n'));
    api.ensureAiContextExcluded(root);
    assert.equal(fs.readFileSync(exclude, 'utf8'), repaired);
    assert.equal(fs.readFileSync(path.join(root, '.gitignore'), 'utf8'), 'existing-user-rule\n');
  }));

regression('B27', 'reads the release roster shipped with each platform', 'plugins/spk/scripts/spk-doctor.cjs',
  source => replaceOnce(source, "readJsonFile(path.join(plugin, 'manifest.json')).value",
    "readJsonFile(path.join(plugin, '..', '..', 'manifest.json')).value"),
  load => fixture((root, write) => {
    const api = load('plugins/spk/scripts/spk-doctor.cjs');
    const roster = { commands: [{ name: '/a' }, { name: '/b' }],
      agents: { orchestrators: [{ name: 'o' }], specialists: [{ name: 's' }] } };
    for (const host of ['claude', 'codex']) {
      const prefix = `packages/${host}`;
      const plugin = path.join(root, prefix);
      write(`${prefix}/.${host}-plugin/plugin.json`, { name: 'spk', version: '1.0.0' });
      const manifest = write(`${prefix}/manifest.json`, roster);
      write(`${prefix}/skills/a/SKILL.md`, '# A\n');
      const skill = write(`${prefix}/skills/b/SKILL.md`, '# B\n');
      if (host === 'claude') {
        write(`${prefix}/agents/o.md`, '# Orchestrator\n');
        write(`${prefix}/agents/s.md`, '# Specialist\n');
      }
      assert.equal(api.inspectInventory(plugin).status, 'pass', `${host} standalone install`);
      fs.unlinkSync(skill);
      assert.equal(api.inspectInventory(plugin).status, 'fail', `${host} missing skill`);
      write(`${prefix}/skills/b/SKILL.md`, '# B\n');
      fs.unlinkSync(manifest);
      assert.equal(api.inspectInventory(plugin).status, 'fail', `${host} missing roster`);
    }
  }));

regression('B28', 'detects a retained upstream skill edited after pinning', DRIFT,
  source => replaceOnce(source, 'if (actual !== expected) {\n      errors.push(`${mirrorPath}',
    'if (false) {\n      errors.push(`${mirrorPath}'),
  load => referenceFixture((root, write, doc, sync) => {
    const mirror = 'skills/engineering/tdd/UPSTREAM.md';
    write('docs/upstream/reference-hashes.json', sync.buildHashIndex({ [doc]: 'Reference content.\n' }, 'pin',
      { [mirror]: 'Pinned skill.\n' }));
    write(mirror, 'Pinned skill.\n');
    const api = load(DRIFT);
    assert.deepEqual(api.collectReferenceDocErrors(root), []);
    write(mirror, 'Recursively read this very UPSTREAM.md.\n');
    assert.match(api.collectReferenceDocErrors(root).join('\n'), /content does not match the pinned upstream skill/);
  }));

regression('B29', 'detects stale reference body content', DRIFT,
  source => replaceOnce(source, 'if (actual !== expected) {\n      errors.push(`${docPath}',
    'if (false) {\n      errors.push(`${docPath}'),
  load => referenceFixture((root, write, doc) => {
    const api = load(DRIFT);
    assert.deepEqual(api.collectReferenceDocErrors(root), []);
    write(doc, fs.readFileSync(path.join(root, doc), 'utf8') + 'Stale or injected body.\n');
    assert.match(api.collectReferenceDocErrors(root).join('\n'), /content does not match the pinned upstream page/);
  }));

regression('B30', 'rejects manual-only sibling invocation while permitting user instructions', INVOCATION,
  source => replaceOnce(source, 'const patterns = manual.map(id => ({', 'const patterns = [].map(id => ({'),
  load => {
    assert.deepEqual(invocationFixture(load, 'Tell the user to run `/setup`.'), []);
    assert.match(invocationFixture(load, 'Run `/setup`.').join('\n'), /instructs the agent.*user-invoked/);
  });

describe.each(cases)('$id $title', ({ file, mutate, probe }) => {
  test('fixed implementation satisfies the invariant', () => {
    probe((relative, options) => loadModule(relative, undefined, options));
  });

  test('controlled revert fails the same invariant with an assertion', () => {
    // Compile first: malformed mutations or missing anchors are harness failures,
    // never acceptable substitutes for observing a failed regression assertion.
    loadModule(file, mutate);
    assert.throws(() => probe((relative, options) => loadModule(relative,
      relative === file ? mutate : undefined, options)), { code: 'ERR_ASSERTION' });
  });
});

test('inventory has one covered row per regression and a reason for every skip', () => {
  const source = fs.readFileSync(__filename, 'utf8');
  const covered = [...source.matchAll(/^ \* (B\d+) \|/gm)].map(match => match[1]);
  const skipped = [...source.matchAll(/^ \* (S\d+) \| (.+)$/gm)];
  assert.deepEqual(covered, cases.map(item => item.id));
  assert.equal(new Set(covered).size, 30);
  assert.equal(skipped.length, 59);
  for (const [, , row] of skipped) assert.match(row, /\| .+; NOT_RUN$/);
});
