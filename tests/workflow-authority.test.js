const fs = require('fs');
const path = require('path');
const { safeLoad } = require('js-yaml');
const { parseFrontmatter } = require('../scripts/generate-platform-artifacts.cjs');

const ROOT = path.join(__dirname, '..');
const SHARED_SKILLS = path.join(ROOT, 'plugins', 'spk', 'skills');
const CODEX_SKILLS = path.join(ROOT, 'plugins', 'spk-codex', 'skills');
const AGENTS = path.join(ROOT, 'plugins', 'spk', 'agents');
const CONTRACT = require('../contracts/workflows.json');
const CONTRACT_BY_ID = new Map(CONTRACT.skills.map(skill => [skill.id, skill]));
const MANUAL_ONLY = new Set(
  CONTRACT.skills
    .filter(skill => !skill.activation.allowImplicitInvocation)
    .map(skill => skill.id)
);

function read(file) {
  return fs.readFileSync(file, 'utf8');
}

// SKILL.md prose is hard-wrapped, so phrase assertions match against collapsed whitespace
function flat(text) {
  return text.replace(/\s+/g, ' ');
}

function nativeSkillFile(id) {
  const skill = CONTRACT_BY_ID.get(id);
  if (!skill) throw new Error(`Unknown contract skill: ${id}`);
  return path.join(ROOT, skill.sources.th, 'SKILL.md');
}

function frontmatter(text) {
  const normalized = text.replace(/\r\n/g, '\n');
  const match = normalized.match(/^---\n([\s\S]*?)\n---/);
  if (!match) return {};
  return Object.fromEntries(match[1].split('\n').flatMap(line => {
    const hit = line.match(/^([A-Za-z][A-Za-z-]*):\s*(.+)$/);
    return hit ? [[hit[1], hit[2].trim().replace(/^['"]|['"]$/g, '')]] : [];
  }));
}

describe('provider-neutral workflow and authority contracts', () => {
  const skillDirs = fs.readdirSync(SHARED_SKILLS, { withFileTypes: true })
    .filter(entry => entry.isDirectory())
    .map(entry => entry.name)
    .sort();

  test('shared skills have standard names, portable bodies, and receipts where applicable', () => {
    expect(skillDirs).toHaveLength(CONTRACT.skills.length);
    for (const name of skillDirs) {
      const text = read(path.join(SHARED_SKILLS, name, 'SKILL.md'));
      const meta = frontmatter(text);
      expect(meta.name).toBe(name);
      expect(Object.keys(meta).sort()).toEqual(
        MANUAL_ONLY.has(name)
          ? ['description', 'disable-model-invocation', 'name']
          : ['description', 'name']
      );
      expect(text).toContain('## Workflow');
      if (name === 'wait-what') {
        expect(text).not.toContain('## Evidence Receipt');
        expect(text).not.toContain('spk.evidence/v1');
      } else {
        expect(text).toContain('## Evidence Receipt');
      }
      expect(text).toContain('## Guardrails');
      expect(text).not.toMatch(/Task\(|\$ARGUMENTS|^!`|\/spk:|claude-(?:opus|sonnet)/m);
    }
  });

  test('user-facing skills present evidence without serialized receipts', () => {
    const userFacingRoots = [
      path.join(ROOT, 'skills'),
      path.join(ROOT, 'locales', 'en', 'skills'),
      SHARED_SKILLS,
    ];

    for (const root of userFacingRoots) {
      const skillFiles = fs.readdirSync(root, { recursive: true, withFileTypes: true })
        .filter(entry => entry.isFile() && entry.name === 'SKILL.md')
        .map(entry => path.join(entry.parentPath, entry.name));

      for (const file of skillFiles) {
        expect(read(file)).not.toMatch(/```ya?ml\s+schema:\s*spk\.evidence\/v1/i);
      }
    }

    for (const name of ['start', 'ask-me']) {
      const text = read(path.join(SHARED_SKILLS, name, 'SKILL.md'));
      expect(flat(text)).toMatch(/user-facing language/i);
      expect(flat(text)).toMatch(/Never output YAML, JSON, schema names, or internal field names/i);
    }
  });

  test('direct practical workflows do not route work to conflicting roles', () => {
    for (const name of ['ask-me', 'add-knowledge', 'test-changes']) {
      const text = read(path.join(SHARED_SKILLS, name, 'SKILL.md'));
      expect(text).toMatch(/\bdirect(?:ly)?\b|current conversation|current thread/i);
      expect(text).not.toMatch(/spk:(?:verifier|planner|plan-orchestrator)/);
    }
    expect(read(path.join(SHARED_SKILLS, 'add-knowledge', 'SKILL.md')))
      .toMatch(/knowledge-maintenance[\s\S]*not feature planning/i);
  });

  test('manual-only invocation policy is equivalent across Claude and Codex payloads', () => {
    expect([...MANUAL_ONLY].sort()).toEqual([
      'add-knowledge',
      'ask-with-docs',
      'bala',
      'check-release',
      'deploy',
      'handoff',
      'implement-spec',
      'improve-codebase',
      'pr',
      'retro',
      'setup',
      'sunzi',
      'task-to-pr',
      'teach',
      'to-questionnaire',
      'to-spec',
      'to-tickets',
      'triage',
      'uninstall',
      'wait-what',
      'wayfinder',
      'write-skills',
    ]);
    for (const name of MANUAL_ONLY) {
      const text = read(path.join(SHARED_SKILLS, name, 'SKILL.md'));
      const meta = frontmatter(text);
      expect(meta['user-invocable']).toBeUndefined();
      expect(meta['disable-model-invocation']).toBe('true');
      const codexText = read(path.join(CODEX_SKILLS, name, 'SKILL.md'));
      expect(frontmatter(codexText)['disable-model-invocation']).toBeUndefined();
      expect(read(path.join(CODEX_SKILLS, name, 'agents', 'openai.yaml')))
        .toContain('allow_implicit_invocation: false');
    }
  });

  test('ask-me permits model invocation across hosts while bala and sunzi remain manual-only', () => {
    for (const [name, allowImplicitInvocation] of [['ask-me', true], ['bala', false], ['sunzi', false]]) {
      const skill = CONTRACT_BY_ID.get(name);
      expect(skill.activation.allowImplicitInvocation).toBe(allowImplicitInvocation);

      for (const file of [
        nativeSkillFile(name),
        path.join(ROOT, skill.sources.en, 'SKILL.md'),
        path.join(SHARED_SKILLS, name, 'SKILL.md'),
      ]) {
        expect(parseFrontmatter(read(file)).fields['disable-model-invocation'])
          .toBe(allowImplicitInvocation ? undefined : true);
      }

      expect(parseFrontmatter(read(path.join(CODEX_SKILLS, name, 'SKILL.md')))
        .fields['disable-model-invocation']).toBeUndefined();
      for (const directory of [path.join(ROOT, skill.sources.th), path.join(CODEX_SKILLS, name)]) {
        const metadata = safeLoad(read(path.join(directory, 'agents', 'openai.yaml')));
        expect(metadata.policy.allow_implicit_invocation).toBe(allowImplicitInvocation);
      }
    }
  });

  test('ask-me is Thai-first and recommends one context-fit deliverable before a gated handoff', () => {
    const english = read(path.join(SHARED_SKILLS, 'ask-me', 'SKILL.md'));
    const thai = read(nativeSkillFile('ask-me'));

    expect(english).toMatch(/Reply in the user's language/i);
    expect(english).toMatch(/Ask exactly one material decision question\s+per message/i);
    expect(english).toMatch(/recommended\s+answer/i);
    expect(english).toMatch(/After confirmation/i);
    expect(english).toMatch(/does not authorize\s+planning or development/i);
    expect(english).toMatch(/native, semi-formal Thai/i);
    expect(english).toMatch(/paragraphs to 2–4 sentences/i);
    expect(english).toMatch(/familiar technical English over literal translation/i);
    expect(english).toMatch(/Bold only 1–3 decision keywords/i);
    expect(english).toMatch(/familiar work analogy only when they reduce reading time/i);
    expect(english).toMatch(/💡 ในความเห็นของผม[\s\S]*use no other emoji/i);
    expect(english).toMatch(/Do not repeat settled\s+context/i);
    expect(english).toMatch(/Context-Aware Handoff/i);
    expect(english).toMatch(
      /\*\*PRD\*\*[\s\S]*\*\*Proposal\*\*[\s\S]*\*\*Presentation \/ Pitch deck\*\*[\s\S]*\*\*Sales asset\*\*/i,
    );
    expect(english).toMatch(/Show at most three deliverables[\s\S]*exactly one\s+recommendation/i);
    expect(english).toMatch(/explicit end-to-end workspace intent/i);
    expect(english).toMatch(/Never invent\s+`\/prd`[\s\S]*`\/proposal`[\s\S]*`\/presentation`[\s\S]*`\/sales`/i);
    expect(english).toMatch(/exact artifact,\s+recipients, and channel[\s\S]*separate\s+delivery approval/i);
    expect(english).toMatch(/Do not modify files, code, Git state, configuration, or external systems/i);
    // The autonomy profile and end-to-end handoff authority are load-bearing
    // guidance, so preserve a bounded ceiling without deleting those controls.
    expect(english.trim().split(/\s+/u).length).toBeLessThan(1250);
    expect(english.split('\n').length).toBeLessThan(190);
    expect(thai).toMatch(/ถามเพียงหนึ่ง decision สำคัญต่อหนึ่งข้อความ/);
    expect(thai).toMatch(/คำตอบที่แนะนำ/);
    expect(thai).toMatch(/ยังไม่อนุญาต\s*ให้ทำ plan หรือเริ่ม dev/);
    expect(thai).toMatch(/PRD[\s\S]*Proposal[\s\S]*Presentation \/ Pitch deck[\s\S]*Sales asset/);
    expect(thai).toMatch(/แสดง deliverable ไม่เกินสามตัว[\s\S]*คำแนะนำหนึ่งตัว/);
    expect(thai).toMatch(/end-to-end workspace intent/);
    expect(thai).toMatch(/ห้ามสร้างชื่อ workflow `\/prd`[\s\S]*`\/proposal`[\s\S]*`\/presentation`[\s\S]*`\/sales`/);
    expect(thai).toMatch(/แสดง artifact จริง ผู้รับ และ channel[\s\S]*ขออนุมัติการส่งแยกอีกครั้ง/);
    expect(thai).toMatch(/ห้ามแก้ไฟล์ code, Git state, configuration หรือระบบภายนอก/);
    expect(thai).toMatch(/ภาษาไทยกึ่งทางการเหมือนคุยกับเพื่อนร่วมงาน/);
    expect(thai).toMatch(/ย่อหน้าละ 2–4 ประโยค/);
    expect(thai).toMatch(/ห้ามแปลโครงประโยคอังกฤษตรง ๆ/);
    expect(thai).toMatch(/ใช้ \*\*ตัวหนา\*\*[\s\S]*1–3 จุด/);
    expect(thai).toMatch(/💡 ในความเห็นของผม[\s\S]*ห้ามใช้ emoji อื่น/);
    expect(thai).toMatch(/ห้ามทวน\s+context ที่ตกลงแล้วทุกข้อความ/);
    expect(Buffer.byteLength(thai, 'utf8')).toBeLessThan(16500);
    expect(thai.split('\n').length).toBeLessThan(185);
  });

  test('plan and code carry explicit end-to-end workspace authority without a second gate', () => {
    const plan = read(path.join(SHARED_SKILLS, 'plan', 'SKILL.md'));
    const implement = read(path.join(SHARED_SKILLS, 'poteto-mode', 'SKILL.md'));

    expect(plan).toMatch(/plan-only[\s\S]*plan-and-implement/i);
    expect(plan).toMatch(/continue into implementation without another user prompt/i);
    expect(implement).toMatch(/explicit implementation[\s\S]*request as bounded workspace authority/i);
    expect(implement).toMatch(/build an internal micro-plan/i);
  });

  test('standalone external and destructive workflows require a bound approval envelope', () => {
    for (const name of ['deploy', 'pr', 'uninstall']) {
      const text = read(path.join(SHARED_SKILLS, name, 'SKILL.md'));
      const mode = CONTRACT_BY_ID.get(name).approvalMode;
      expect(text).toContain('"schema": "spk.approval/v1"');
      expect(text).toContain('"status": "NEEDS_USER_INPUT"');
      expect(text).toContain(`"approval_mode": "${mode}"`);
      expect(text).toContain('"intent_digest"');
      expect(text).toMatch(/recomput|revalidat/i);
      expect(flat(text)).toMatch(/structured choice prompt.*numbered list/i);
      expect(flat(text)).toMatch(/never label it only `Approve`|"choices"/i);
    }
  });

  test('only deploy still binds approval to a typed digest', () => {
    const deploy = read(path.join(SHARED_SKILLS, 'deploy', 'SKILL.md'));
    expect(CONTRACT_BY_ID.get('deploy').approvalMode).toBe('bound_token');
    expect(deploy).toMatch(/spk-approve:<intent_digest>/);
    expect(flat(deploy)).toMatch(/a plain affirmative is never sufficient/i);
    expect(flat(deploy)).toMatch(/prefix of at least 12 hex characters/i);

    for (const name of ['pr', 'uninstall']) {
      const text = read(path.join(SHARED_SKILLS, name, 'SKILL.md'));
      expect(CONTRACT_BY_ID.get(name).approvalMode).toBe('confirm');
      expect(text).not.toMatch(/spk-approve:<intent_digest>/);
      expect(flat(text)).toMatch(/plain affirmative/i);
      expect(flat(text)).toMatch(/drift invalidates|Any state drift/i);
    }
  });

  test('task-to-pr treats explicit invocation as task-bound authority through browser QA and CI repair', () => {
    const text = read(path.join(SHARED_SKILLS, 'task-to-pr', 'SKILL.md'));
    expect(CONTRACT_BY_ID.get('task-to-pr').approvalMode).toBe('task_bound');
    expect(text).not.toContain('"status": "NEEDS_USER_INPUT"');
    expect(text).toMatch(/explicit (?:current )?request to take one identified task to a pull request/i);
    expect(text).toMatch(/local browser QA/i);
    expect(text).toMatch(/start the documented local application/i);
    expect(text).toMatch(/repair[\s\S]*commit[\s\S]*push[\s\S]*without another prompt/i);
    expect(text).toMatch(/never merge or deploy/i);
  });

  test('the contract defines approval modes and a button-first interaction policy', () => {
    expect(Object.keys(CONTRACT.approvalModes).sort()).toEqual(['bound_token', 'confirm', 'repo_policy', 'task_bound']);
    expect(CONTRACT.approvalModes.confirm).toMatch(/immediately preceding message/i);
    expect(CONTRACT.approvalModes.bound_token).toMatch(/at least 12 hex characters/i);
    expect(CONTRACT.approvalModes.bound_token).toMatch(/never sufficient/i);
    expect(CONTRACT.approvalModes.task_bound).toMatch(/explicit current request[\s\S]*pull request authorizes bounded/i);
    expect(CONTRACT.approvalModes.task_bound).toMatch(/never authorizes merge, deployment/i);

    const policy = CONTRACT.interactionPolicy;
    expect(policy.choicePrompt).toMatch(/structured choice prompt[\s\S]*numbered list/i);
    expect(policy.options).toMatch(/exactly one is marked as recommended/i);
    expect(policy.labels).toMatch(/bare 'Approve' label is invalid/i);
    expect(policy.freeForm).toMatch(/free-form answer/i);
    expect(policy.revalidation).toMatch(/material drift[\s\S]*Incidental metadata/i);

    for (const name of [
      'ask-me', 'asking', 'start', 'wizard', 'design-options', 'to-questionnaire', 'setup',
    ]) {
      const text = flat(read(path.join(SHARED_SKILLS, name, 'SKILL.md')));
      expect(text).toMatch(/structured choice prompt if one is available; otherwise present a numbered list/i);
      expect(text).toMatch(/free-form answer stays possible/i);
    }
  });

  test('task-to-pr is bounded, independently reviewed, and never merges', () => {
    const text = read(path.join(SHARED_SKILLS, 'task-to-pr', 'SKILL.md'));
    expect(flat(text)).toMatch(/at most two post-publication repair rounds/i);
    expect(text).toMatch(/fresh reviewer|fresh independent review/i);
    expect(text).toContain('--no-ext-diff');
    expect(text).toMatch(/Unicode NFC/);
    expect(text).toMatch(/resulting commit's parent, tree/);
    expect(text).toContain('"payload_digest"');
    expect(text).toMatch(/complete semantic tool\/API argument/);
    expect(text).toMatch(/Immediately before each\s+(?:identified-task|ticket) write/);
    expect(text).toContain('If-Match');
    expect(text).toMatch(/every task-relevant check\s+passes/i);
    expect(text).toContain('READY_FOR_HUMAN_MERGE');
    expect(text).toMatch(/browser QA/i);
    expect(text).toMatch(/Never merge/i);
  });

  test('pull-request workflows pin the selected repository instead of inferring a fork parent', () => {
    const repositoryGuidance = read(path.join(ROOT, 'CLAUDE.md'));
    expect(repositoryGuidance).toContain('GH_REPO=apipoj/skills');
    expect(flat(repositoryGuidance)).toMatch(/never rely on.*fork parent/i);

    for (const name of ['pr', 'task-to-pr']) {
      const english = read(path.join(SHARED_SKILLS, name, 'SKILL.md'));
      const thai = read(nativeSkillFile(name));

      for (const text of [english, thai]) {
        expect(text).toContain('GH_REPO=<owner/repo>');
        expect(flat(text)).toMatch(/explicit repository selector/i);
        expect(flat(text)).toMatch(/fork parent/i);
      }

      const contract = CONTRACT_BY_ID.get(name);
      expect(flat(JSON.stringify(contract.workflow))).toMatch(/explicit repository selector/i);
    }
  });

  test('pr body template uses Summary, Evidence, and Merge Danger without dropping safety gates', () => {
    const english = read(path.join(SHARED_SKILLS, 'pr', 'SKILL.md'));
    const thai = read(nativeSkillFile('pr'));

    for (const text of [english, thai]) {
      expect(text).toContain('## Summary');
      expect(text).toContain('## Evidence');
      expect(text).toContain('## Merge Danger');
      expect(text).toMatch(/one-way/);
      expect(text).toMatch(/two-way/);
      expect(text).toMatch(/Blast Radius/);
      expect(flat(text)).toMatch(/prepare-only/i);
      expect(text).toContain('"schema": "spk.approval/v1"');
      expect(flat(text)).toMatch(/secret-scan/i);
      expect(flat(text)).toMatch(/dirty `main`|dirty\/untracked/i);
      expect(text).toContain('c55ee46073ed923f86ce59a5eb3b6d895095d1b7');
      expect(text).toMatch(/Dex Horthy/);
    }

    expect(english).toContain('## Guardrails');
    expect(thai).toContain('## Safety Rules');
  });

  test('tdd never implies automatic commits; it keeps separate explicit authorization', () => {
    for (const file of [path.join(SHARED_SKILLS, 'tdd', 'SKILL.md'), nativeSkillFile('tdd')]) {
      const text = read(file);
      expect(text).toMatch(/separate explicit authorization|separately authorized|แยกต่างหาก/);
      expect(text).not.toMatch(/Commit per coherent cycle|Commit ตาม commit message|ผลิต code ที่ commit แล้ว/);
    }
  });

  // Owner decision (2026-12-19): poteto-mode may take reversible delivery steps on its own
  // (commit on a non-default branch, push that branch, open or update a PR) under the
  // repo_policy approval mode. Everything a closed PR cannot undo stays behind approval.
  test('poteto-mode delivers to a pull request under repo_policy and still gates irreversible effects', () => {
    const poteto = CONTRACT_BY_ID.get('poteto-mode');
    expect(poteto.effectLevel).toBe('external_write');
    expect(poteto.approvalMode).toBe('repo_policy');
    expect(poteto.autonomyProfile).toBe('afk_local');
    for (const name of ['tdd', 'task-to-pr']) {
      expect(CONTRACT_BY_ID.get(name).approvalMode).not.toBe('repo_policy');
    }
    expect(CONTRACT.skills.filter(skill => skill.approvalMode === 'repo_policy').map(skill => skill.id))
      .toEqual(['poteto-mode']);

    const mode = flat(CONTRACT.approvalModes.repo_policy);
    expect(mode).toMatch(/commit on a non-default branch, a push of that branch, and pull-request create\/update/i);
    expect(mode).toMatch(/repository's own instructions allow it or are silent/i);
    expect(mode).toMatch(/never authorizes merge, deployment, publishing, force-push, default- or protected-branch writes[\s\S]*destructive or irreversible effects unless the repository's instructions grant that target/i);

    const guardrails = flat(poteto.guardrails.join(' '));
    expect(guardrails).toMatch(/Never merge, deploy, publish, force-push, write a default or protected branch[\s\S]*destructive or irreversible effect without the owner's explicit approval for that target, unless repository instructions grant it/i);
    expect(guardrails).toMatch(/Obey repository instructions that forbid agent commits, pushes, or pull requests/i);
    expect(flat(JSON.stringify(poteto.workflow))).toMatch(/Stop before merge/);

    const english = flat(read(path.join(SHARED_SKILLS, 'poteto-mode', 'SKILL.md')));
    expect(english).toMatch(/commit on a non-default branch, push that branch, and open or update its pull request/i);
    expect(english).toMatch(/Merging, deploying, publishing, force-pushing, writing to the default or a protected branch[\s\S]*destructive or irreversible effect need the owner's explicit approval for that target unless the repository's instructions grant it/i);
    expect(english).toMatch(/closing a pull request undoes the first group and nothing undoes the second/i);
    expect(english).toMatch(/Stop before merge/);
    expect(english).not.toMatch(/separate explicit authorization/i);

    const thai = flat(read(nativeSkillFile('poteto-mode')));
    expect(thai).toMatch(/commit บน branch ที่ไม่ใช่ default branch[\s\S]*push branch นั้น[\s\S]*pull request/);
    expect(thai).toMatch(/merge, deploy, publish, force-push[\s\S]*ต้องได้การอนุมัติจากเจ้าของสำหรับ target นั้นก่อน เว้นแต่ repository instructions ให้สิทธิ์ไว้แล้ว/);
    expect(thai).toMatch(/หยุดก่อน merge/);
  });

  test('the main skill owns approval and any delegated worker never solicits it', () => {
    // The deploy/PR worker agents were folded into their skills; the gate stays with the skill.
    const deploy = read(path.join(SHARED_SKILLS, 'deploy', 'SKILL.md'));
    expect(deploy).toContain('spk.approval/v1');
    expect(deploy).toMatch(/spk-approve:<intent_digest>/);
    expect(deploy).toMatch(/worker must not ask the user questions or expand scope/i);
    expect(read(path.join(SHARED_SKILLS, 'pr', 'SKILL.md'))).toMatch(/"approval_mode": "confirm"/);
  });

  test('every agent declares least-privilege controls and a typed receipt', () => {
    const files = fs.readdirSync(AGENTS).filter(file => file.endsWith('.md'));
    const manifest = JSON.parse(read(path.join(ROOT, 'manifest.json')));
    expect(files).toHaveLength(manifest.agents.orchestrators.length + manifest.agents.specialists.length);
    for (const file of files) {
      const text = read(path.join(AGENTS, file));
      const meta = frontmatter(text);
      expect(meta.tools).toBeTruthy();
      expect(meta.permissionMode).toBe('default');
      expect(Number(meta.maxTurns)).toBeGreaterThan(0);
      expect(Number(meta.maxTurns)).toBeLessThanOrEqual(18);
      expect(text).toContain('## Evidence Receipt');
      expect(text).toContain('"schema":"spk.evidence/v1"');
      expect(text).toContain('## Completion Status Protocol');
    }
  });

  test('no fixed-pipeline orchestrator agents ship; workflows run as skills', () => {
    const manifest = JSON.parse(read(path.join(ROOT, 'manifest.json')));
    expect(manifest.agents.orchestrators).toEqual([]);
    for (const name of ['plan-orchestrator', 'build-orchestrator', 'audit-orchestrator', 'deploy-orchestrator']) {
      expect(fs.existsSync(path.join(AGENTS, `${name}.md`))).toBe(false);
    }
  });
});
