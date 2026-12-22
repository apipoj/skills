const fs = require('fs');
const os = require('os');
const path = require('path');
const { collectResponsePolicyErrors } = require('../scripts/verify-response-policy.cjs');

const ROOT = path.join(__dirname, '..');
const CONTRACT = require('../contracts/workflows.json');

const temporaryRoots = [];

function makeTemp() {
  const dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'spk-resp-')));
  temporaryRoots.push(dir);
  return dir;
}

function contractWith(skills) {
  return { responsePolicy: CONTRACT.responsePolicy, skills };
}

// one skill, both locales, each carrying whatever body the test needs
function fixture(bodies) {
  const dir = makeTemp();
  const skill = {
    id: 'demo',
    sources: { th: 'skills/demo', en: 'locales/en/skills/demo' },
  };
  const targets = {
    spk: path.join(dir, 'plugins/spk/skills/demo/SKILL.md'),
    en: path.join(dir, 'locales/en/skills/demo/SKILL.md'),
    th: path.join(dir, 'skills/demo/SKILL.md'),
  };
  for (const [key, file] of Object.entries(targets)) {
    if (bodies[key] === undefined) continue;
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, bodies[key]);
  }
  return { dir, contract: contractWith([skill]), targets };
}

const { heading, block, choicePromptAddendum } = CONTRACT.responsePolicy;
const CANONICAL = `# Demo\n\n${heading}\n\n${block}\n\n## Workflow\n`;

afterEach(() => {
  for (const root of temporaryRoots.splice(0)) {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

describe('response policy gate', () => {
  test('passes when both locales carry the canonical block', () => {
    const { dir, contract } = fixture({ spk: CANONICAL, en: CANONICAL });
    expect(collectResponsePolicyErrors(dir, contract)).toEqual([]);
  });

  test('rejects a reworded block', () => {
    const reworded = CANONICAL.replace('keep it in its English form', 'translate it into Thai');
    expect(reworded).not.toBe(CANONICAL);
    const { dir, contract } = fixture({ spk: reworded, en: CANONICAL });
    expect(collectResponsePolicyErrors(dir, contract)).toEqual([
      'plugins/spk/skills/demo/SKILL.md: missing the canonical "## Response Rules" block verbatim',
    ]);
  });

  test('rejects a missing block in the English mirror', () => {
    const { dir, contract } = fixture({ spk: CANONICAL, en: '# Demo\n\n## Workflow\n' });
    expect(collectResponsePolicyErrors(dir, contract)).toEqual([
      'locales/en/skills/demo/SKILL.md: missing the canonical "## Response Rules" block verbatim',
    ]);
  });

  test('accepts the choice-prompt addendum directly after the block', () => {
    const withAddendum = `# Demo\n\n${heading}\n\n${block}\n\n${choicePromptAddendum}\n\n## Workflow\n`;
    const { dir, contract } = fixture({ spk: withAddendum, en: withAddendum });
    expect(collectResponsePolicyErrors(dir, contract)).toEqual([]);
  });

  test('rejects an addendum that floats elsewhere in the file', () => {
    const floating = `# Demo\n\n${choicePromptAddendum}\n\n${heading}\n\n${block}\n\n## Workflow\n`;
    const { dir, contract } = fixture({ spk: floating, en: floating });
    expect(collectResponsePolicyErrors(dir, contract)).toEqual([
      'plugins/spk/skills/demo/SKILL.md: choicePromptAddendum must directly follow the block',
      'locales/en/skills/demo/SKILL.md: choicePromptAddendum must directly follow the block',
    ]);
  });

  test('rejects the retired Thai-first heading', () => {
    const stale = `${CANONICAL}\n## Thai-first Experience\n`;
    const { dir, contract } = fixture({ spk: stale, en: CANONICAL });
    expect(collectResponsePolicyErrors(dir, contract)).toEqual([
      'plugins/spk/skills/demo/SKILL.md: still carries the retired "## Thai-first Experience" heading',
    ]);
  });

  test('reports a missing file rather than throwing', () => {
    const { dir, contract, targets } = fixture({ spk: CANONICAL, en: CANONICAL });
    fs.rmSync(targets.en);
    expect(collectResponsePolicyErrors(dir, contract)).toEqual([
      'MISSING skill file: locales/en/skills/demo/SKILL.md',
    ]);
  });

  // 6.3.0 built these with path.join, so Windows reported "locales\en\..." and
  // the suite failed there while passing on macOS
  test('reports POSIX paths on every platform', () => {
    const { dir, contract, targets } = fixture({ spk: '# Demo\n', en: '# Demo\n' });
    fs.rmSync(targets.en);
    const errors = collectResponsePolicyErrors(dir, contract);
    expect(errors).toHaveLength(2);
    for (const error of errors) {
      expect(error).not.toContain('\\');
      expect(error).toMatch(/(plugins|locales)\/[\w/-]+\/SKILL\.md/);
    }
  });

  test('every shipped skill and mirror satisfies the gate', () => {
    expect(collectResponsePolicyErrors(ROOT, CONTRACT)).toEqual([]);
  });

  // the gate only checks that contract and files agree, so a bad edit to the
  // contract propagates into 120 files without failing anything. These two pin
  // what the block is supposed to say.
  // The 8.2.0 block, as shipped, so the retired-rule checks run against the real
  // text a stale copy would carry rather than a made-up variant.
  const RETIRED_BLOCK_LINES = [
    "- **Simplicity** — one idea per sentence; the plain word over the impressive one.",
    "- **Brevity** — answer first, then stop; no preamble, no restating the request, no summarizing what you just wrote.",
    "- **Clarity** — lead with the outcome, then what changed and what it costs; label an unverified claim as unverified.",
    "- **Humanity** — write as a colleague, not a system; familiar technical English over literal translation; no performative enthusiasm, no apology theater, no location stereotypes.",
  ];
  const stale = (body) => body.replace('- **Terminology** — ', `${RETIRED_BLOCK_LINES.join('\n')}\n- **Terminology** — `);

  test('rejects a retired rule next to the canonical block', () => {
    const extra = CANONICAL.replace('## Workflow', `${RETIRED_BLOCK_LINES[1]}\n\n## Workflow`);
    const { dir, contract } = fixture({ spk: extra, en: CANONICAL });
    expect(collectResponsePolicyErrors(dir, contract)).toEqual([
      'plugins/spk/skills/demo/SKILL.md: still carries the retired "Brevity" response rule',
    ]);
  });

  test('rejects the full 8.2.0 block in the runtime payload', () => {
    const old = stale(CANONICAL);
    expect(old).not.toBe(CANONICAL);
    const { dir, contract } = fixture({ spk: old, en: CANONICAL });
    expect(collectResponsePolicyErrors(dir, contract)).toEqual([
      'plugins/spk/skills/demo/SKILL.md: missing the canonical "## Response Rules" block verbatim',
    ]);
  });

  test('a Thai source that keeps the heading must carry the canonical block', () => {
    const ok = fixture({ spk: CANONICAL, en: CANONICAL, th: CANONICAL });
    expect(collectResponsePolicyErrors(ok.dir, ok.contract)).toEqual([]);
    const old = fixture({ spk: CANONICAL, en: CANONICAL, th: stale(CANONICAL) });
    expect(collectResponsePolicyErrors(old.dir, old.contract)).toEqual([
      'skills/demo/SKILL.md: carries "## Response Rules" without the canonical block verbatim',
      'skills/demo/SKILL.md: still carries the retired "Simplicity" response rule',
      'skills/demo/SKILL.md: still carries the retired "Brevity" response rule',
      'skills/demo/SKILL.md: still carries the retired "Clarity" response rule',
      'skills/demo/SKILL.md: still carries the retired "Humanity" response rule',
    ]);
  });

  test('a Thai source with its own Thai rules and no English heading passes', () => {
    const thai = '# สาธิต\n\n## ภาษาไทยแบบคนทำงาน\n\nตอบเป็นภาษาไทย\n';
    const { dir, contract } = fixture({ spk: CANONICAL, en: CANONICAL, th: thai });
    expect(collectResponsePolicyErrors(dir, contract)).toEqual([]);
  });

  // the gate only checks that contract and files agree, so a bad edit to the
  // contract propagates into 120 files without failing anything. These pin
  // what the block is supposed to say.
  test('the canonical block keeps the language and Terminology rules', () => {
    expect(block.startsWith("Reply in the user's language. Answer first, then stop.\n\n")).toBe(true);
    expect(block).toContain('- **Terminology** — ');
    expect(block).toContain('Keep working without user input');
  });

  test('the canonical block no longer carries the four retired style rules', () => {
    for (const rule of ['Simplicity', 'Brevity', 'Clarity', 'Humanity']) {
      expect(block).not.toContain(`**${rule}**`);
    }
  });

  test('the Terminology rule keeps both failure shapes it exists to prevent', () => {
    expect(block).toContain('ผลเทสท์'); // phonetic respelling of an English term
    expect(block).toContain('หูจับ'); // literal translation of an English term
  });
});
