// tests/gh-target-hook.test.js
// Runs the repo dev hooks in .claude/hooks/ as Claude Code does: hook JSON on
// stdin, exit 2 plus a stderr message to block, exit 0 to allow. Every
// reproducing input from the PR #36 review (head 4978e9f) has a fixture here.
const { spawn, spawnSync, execFileSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const HOOK = path.join(ROOT, '.claude', 'hooks', 'gh-target.cjs');
const DEFAULT_HOOK = path.join(ROOT, '.claude', 'hooks', 'gh-default-repo.cjs');

const cleanEnv = { ...process.env };
delete cleanEnv.GH_REPO;
const oursEnv = { ...cleanEnv, GH_REPO: 'apipoj/skills' };

const tmpDirs = [];
function tmp(prefix) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
  tmpDirs.push(dir);
  return dir;
}
afterAll(() => { for (const dir of tmpDirs) fs.rmSync(dir, { recursive: true, force: true }); });

function makeRepo(branch) {
  const dir = tmp('gh-target-');
  execFileSync('git', ['init', '-q', '-b', branch], { cwd: dir });
  execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.invalid', 'commit', '-q', '--allow-empty', '-m', 'init'], { cwd: dir });
  return dir;
}

const featureRepo = makeRepo('feature/x');
const mainRepo = makeRepo('main');

function runHook(command, { cwd = featureRepo, env = cleanEnv, raw } = {}) {
  const input = raw !== undefined ? raw : JSON.stringify({
    session_id: 'test', cwd, hook_event_name: 'PreToolUse', tool_name: 'Bash',
    tool_input: { command, description: 'test' }, tool_use_id: 'toolu_test',
  });
  const result = spawnSync(process.execPath, [HOOK], { input, env, encoding: 'utf8', timeout: 15000 });
  return { code: result.status, stderr: result.stderr };
}

const REPO_FIX = 'add --repo apipoj/skills (this repo is a fork of mattpocock/skills)';
const blocked = (command, opts) => runHook(command, opts).code === 2;

describe('registration in .claude/settings.json', () => {
  const settings = JSON.parse(fs.readFileSync(path.join(ROOT, '.claude', 'settings.json'), 'utf8'));

  test('PreToolUse runs gh-target.cjs on Bash and blocks when the hook itself fails', () => {
    const [entry] = settings.hooks.PreToolUse;
    expect(entry.matcher).toBe('Bash');
    const [hook] = entry.hooks;
    expect(hook).toMatchObject({ type: 'command', command: 'node', onFailure: 'block' });
    expect(hook.args).toEqual(['${CLAUDE_PROJECT_DIR}/.claude/hooks/gh-target.cjs']);
    expect(fs.existsSync(HOOK)).toBe(true);
  });

  test('SessionStart runs gh-default-repo.cjs and settings carry no permission deny rules', () => {
    const [hook] = settings.hooks.SessionStart[0].hooks;
    expect(hook).toMatchObject({ type: 'command', command: 'node' });
    expect(hook.args).toEqual(['${CLAUDE_PROJECT_DIR}/.claude/hooks/gh-default-repo.cjs']);
    expect(fs.existsSync(DEFAULT_HOOK)).toBe(true);
    expect(settings.permissions).toBeUndefined();
  });
});

describe('gh-target: gh commands not known to be read-only must target apipoj/skills', () => {
  test.each([
    'gh pr create --base main --title t --body b',
    'gh pr merge 12 --squash',
    'gh pr comment 12 --body "looks good"',
    'gh pr edit 12 --add-label x',
    'gh pr close 12',
    'gh pr review 12 --approve',
    'gh issue create --title t --body b',
    'gh issue comment 3 --body b',
    'gh release create v1.0.0',
    'gh release delete v1.0.0 --yes',
    'gh repo edit --description d',
    'gh workflow run verify.yml',
    'gh label create bug',
    'gh some-future-command do-it',
    'git add -A && gh pr create --fill',
    'bash -c "gh pr comment 1 --body hi"',
    // review finding 1: option values and URLs must not satisfy the target check
    'gh pr comment 1 --body https://github.com/apipoj/skills',
    "gh pr comment 1 --body '--repo=apipoj/skills'",
    'gh pr comment 12 https://github.com/apipoj/skills/pull/12 --body b',
  ])('rejects %s', command => {
    const { code, stderr } = runHook(command);
    expect(code).toBe(2);
    expect(stderr).toContain(REPO_FIX);
  });

  test.each([
    // review finding 1: a literal other-repo target is rejected even with --repo or GH_REPO
    ['gh pr comment -R apipoj/skills https://github.com/mattpocock/skills/pull/1 --body test', cleanEnv],
    ['gh pr comment https://github.com/mattpocock/skills/pull/1 --body test', oursEnv],
    ['gh secret delete TEST_VALUE --repo mattpocock/skills', cleanEnv],
    ['gh pr create --repo mattpocock/skills --fill', oursEnv],
    ['gh pr merge 1 --repo=mattpocock/skills -- https://github.com/mattpocock/skills/pull/1', cleanEnv],
    ['gh repo set-default mattpocock/skills', cleanEnv],
    ['gh repo delete mattpocock/skills --yes', oursEnv],
  ])('rejects other-repo target: %s', (command, env) => {
    const { code, stderr } = runHook(command, { env });
    expect(code).toBe(2);
    expect(stderr).toMatch(/other than apipoj\/skills/);
  });

  test.each([
    'gh pr create --repo apipoj/skills --base main --fill',
    'gh pr create -R apipoj/skills --fill',
    'gh pr create -Rapipoj/skills --fill',
    'gh pr create --repo=apipoj/skills --fill',
    // review finding 6: -R=value is a valid pflag spelling
    'gh pr comment 1 --body test -R=apipoj/skills',
    'GH_REPO=apipoj/skills gh pr create --fill',
    'export GH_REPO=apipoj/skills; gh pr merge 12 --squash',
    'env GH_REPO=apipoj/skills gh issue comment 3 --body b',
    'gh release create v1.0.0 --repo apipoj/skills',
    'gh pr comment 1 -R apipoj/skills --body "see https://github.com/apipoj/skills/pull/2"',
    'gh repo set-default apipoj/skills',
    'gh repo set-default --view',
    'gh pr create --help',
    'gh pr merge -h',
  ])('allows %s', command => {
    expect(runHook(command)).toEqual({ code: 0, stderr: '' });
  });

  test.each([
    'gh', 'gh --version', 'gh pr view 12', 'gh pr list', 'gh pr diff 12', 'gh pr checks 12',
    'gh pr status', 'gh issue view 3', 'gh issue list', 'gh release view v1.0.0', 'gh repo view',
    'gh run list', 'gh secret list', 'gh search prs --author @me', 'gh auth status',
    'gh pr view 1 --repo mattpocock/skills',
    'gh api repos/{owner}/{repo}/pulls',
    'gh api repos/mattpocock/skills/pulls?state=open',
    'gh api graphql -f query="query { viewer { login } }"',
  ])('lets read-only %s through', command => {
    expect(runHook(command)).toEqual({ code: 0, stderr: '' });
  });
});

describe('gh-target: gh api writes', () => {
  test.each([
    ['gh api -X POST repos/{owner}/{repo}/issues/1/comments -f body=hi', cleanEnv],
    ['gh api repos/{owner}/{repo}/issues/1/comments -f body=hi', cleanEnv],
    ['gh api -X PUT user/starred/mattpocock/skills', oursEnv],
    // review finding 2
    ['GH_REPO=apipoj/skills gh api -X POST repos/mattpocock/skills/issues/1/comments -f body=test', cleanEnv],
    ['gh api -X=DELETE repos/mattpocock/skills/issues/comments/123', cleanEnv],
    ['gh api repos/mattpocock/skills/issues/1/comments -fbody=test', cleanEnv],
    ['gh api graphql -X POST --input query.json', cleanEnv],
    ['gh api --method=DELETE repos/mattpocock/skills/issues/comments/1', oursEnv],
    ['gh api graphql -f query="mutation { addStar(input: {}) { clientMutationId } }"', cleanEnv],
    ['gh api graphql -f query=@mutation.graphql', cleanEnv],
    ['gh api graphql -f query="mutation { closeIssue(input: {issueId: \\"mattpocock\\"}) { clientMutationId } }"', oursEnv],
  ])('rejects %s', (command, env) => {
    expect(runHook(command, { env }).code).toBe(2);
  });

  test.each([
    ['gh api -X POST repos/apipoj/skills/issues/1/comments -f body=hi', cleanEnv],
    ['gh api -XPATCH /repos/apipoj/skills/pulls/1 -f title=t', cleanEnv],
    ['GH_REPO=apipoj/skills gh api -X PATCH repos/{owner}/{repo}/pulls/1 -f title=t', cleanEnv],
    ['gh api graphql -f query="mutation { resolveReviewThread(input: {threadId: \\"x\\"}) { thread { id } } }"', oursEnv],
  ])('allows %s', (command, env) => {
    expect(runHook(command, { env })).toEqual({ code: 0, stderr: '' });
  });
});

describe('gh-target: review of e86ec90', () => {
  test.each([
    // finding 4: placeholders are expanded one by one before the path is compared
    ['GH_REPO=apipoj/skills gh api repos/mattpocock/{repo}/issues/1/comments -f body=test', cleanEnv],
    ['gh api repos/{owner}/forked/issues/1/comments -f body=test', oursEnv],
    // finding 4: destination arguments
    ['gh issue transfer 123 mattpocock/skills --repo apipoj/skills', cleanEnv],
    ['gh repo sync mattpocock/skills --source apipoj/skills', cleanEnv],
  ])('rejects other-repo target %s', (command, env) => {
    const { code, stderr } = runHook(command, { env });
    expect(code).toBe(2);
    expect(stderr).toMatch(/other than apipoj\/skills/);
  });

  test.each([
    ['gh issue transfer 123 apipoj/skills --repo apipoj/skills', cleanEnv],
    ['gh repo sync apipoj/skills --source mattpocock/skills', cleanEnv],
    ['GH_REPO=apipoj/skills gh api repos/{owner}/{repo}/issues/1/comments -f body=test', cleanEnv],
    ['gh api repos/apipoj/{repo}/issues/1/comments -f body=test', oursEnv],
  ])('allows %s', (command, env) => {
    expect(runHook(command, { env })).toEqual({ code: 0, stderr: '' });
  });

  test('finding 5: a here-string does not hide the next line', () => {
    expect(runHook('jq -r .name <<< "$data"\ngh pr comment 1 --repo mattpocock/skills --body test').code).toBe(2);
    expect(runHook('jq -r .name <<< "$data"\ngh pr view 1').code).toBe(0);
    expect(runHook("grep x <<<'gh pr comment 1 --body t'").code).toBe(0);
  });

  test('finding 6: remote.<name>.mirror turns a plain push into a mirror push', () => {
    const repo = makeRepo('feature/m');
    execFileSync('git', ['config', 'remote.origin.mirror', 'true'], { cwd: repo });
    expect(blocked('git push origin', { cwd: repo })).toBe(true);
    expect(blocked('git push', { cwd: repo })).toBe(true);
    expect(blocked('git push origin feature/m', { cwd: repo })).toBe(true);
    expect(runHook('git push --dry-run origin', { cwd: repo }).code).toBe(0);
    expect(blocked('git -c remote.origin.mirror=true push origin')).toBe(true);
    expect(runHook('git push origin feature/x').code).toBe(0);
  });

  test('minor: read-only attestation operations pass', () => {
    expect(runHook('gh attestation verify artifact.tar.gz --owner apipoj').code).toBe(0);
    expect(runHook('gh attestation download artifact.tar.gz --owner apipoj').code).toBe(0);
  });

  test('minor: the word mutation inside a GraphQL string is not an operation', () => {
    expect(runHook('gh api graphql -f query=\'query { search(query: "mutation", type: ISSUE, first: 1) { issueCount } }\'').code).toBe(0);
    expect(runHook('gh api graphql -f query=\'mutation { addStar(input: {starrableId: "x"}) { clientMutationId } }\'').code).toBe(2);
  });

  test('minor: GH_REPO set in a subshell or before a substitution is not tracked (documented: use --repo)', () => {
    expect(runHook('(export GH_REPO=apipoj/skills; gh pr comment 1 --body test)').code).toBe(2);
    expect(runHook('export GH_REPO=apipoj/skills; echo "$(gh pr comment 1 --body test)"').code).toBe(2);
    expect(runHook('(gh pr comment 1 --repo apipoj/skills --body test)').code).toBe(0);
    expect(runHook('echo "$(gh pr comment 1 --repo apipoj/skills --body test)"').code).toBe(0);
  });
});

describe('gh-target: shell forms the hook follows (review finding 4)', () => {
  test.each([
    "bash -lc 'gh pr comment 1 --body test'",
    "sh -c 'gh pr comment 1 --body test'",
    'if true; then gh pr comment 1 --body test; fi',
    `printf '%s' "$(gh pr comment 1 --body test)"`,
    'echo `gh pr comment 1 --body test`',
    'x=$(gh pr comment 1 --body test)',
    'eval "gh pr comment 1 --body test"',
    '(export GH_REPO=apipoj/skills); gh pr comment 1 --body test',
    'export GH_REPO=apipoj/skills; unset GH_REPO; gh pr comment 1 --body test',
  ])('rejects %s', command => {
    expect(runHook(command).code).toBe(2);
  });

  test('env -u and unset drop a GH_REPO set in the session environment', () => {
    expect(blocked('env -u GH_REPO gh pr comment 1 --body test', { env: oursEnv })).toBe(true);
    expect(blocked('env -i PATH=/bin gh pr comment 1 --body test', { env: oursEnv })).toBe(true);
    expect(blocked('unset GH_REPO; gh pr comment 1 --body test', { env: oursEnv })).toBe(true);
    expect(blocked('gh pr comment 1 --body test', { env: oursEnv })).toBe(false);
    expect(blocked('gh pr create --fill', { env: { ...cleanEnv, GH_REPO: 'mattpocock/skills' } })).toBe(true);
  });

  test('heredoc content is data, not a command (review finding 6)', () => {
    expect(runHook("cat <<'EOF'\ngh pr comment 1 --body test\nEOF").code).toBe(0);
    expect(runHook('cat <<EOF > notes.md\ngh pr create --fill\nEOF\necho done').code).toBe(0);
    expect(runHook("cat <<'EOF'\nhello\nEOF\ngh pr comment 1 --body test").code).toBe(2);
  });
});

describe('gh-target: force pushes that can reach main or master', () => {
  test.each([
    'git push --force origin main',
    'git push -f origin master',
    'git push --force-with-lease origin main',
    'git push --force-with-lease=main:abc123 origin main',
    'git push origin +main',
    'git push origin +HEAD:refs/heads/main',
    'git push -fu origin feature/x:main',
    'git -C . push --force origin main',
    'git push --force --all origin',
    'git push origin :main',
    'git push origin --delete main',
    // review finding 3
    'git push --mirror origin',
    'git push origin +:',
    "git push origin '+refs/heads/*:refs/heads/*'",
    'git -c remote.origin.push=HEAD:refs/heads/main push --force-with-lease origin',
  ])('rejects %s', command => {
    const { code, stderr } = runHook(command);
    expect(code).toBe(2);
    expect(stderr).toMatch(/push your own branch and open a pull request/);
  });

  test('rejects a bare force push while main is checked out', () => {
    expect(blocked('git push --force', { cwd: mainRepo })).toBe(true);
    expect(blocked('git push --force-with-lease origin HEAD', { cwd: mainRepo })).toBe(true);
  });

  test('rejects a bare force push when the remote has a configured push refspec', () => {
    const repo = makeRepo('feature/y');
    execFileSync('git', ['config', 'remote.origin.push', 'HEAD:refs/heads/main'], { cwd: repo });
    expect(blocked('git push --force-with-lease origin', { cwd: repo })).toBe(true);
  });

  test.each([
    'git push --force-with-lease origin feature/x',
    'git push --force-with-lease',
    'git push -f origin HEAD',
    'git push --force-with-lease origin HEAD:feature/x',
    'git push origin main',
    'git push -u origin feature/x',
    'git push origin feature/x:main',
    // review finding 6: a dry run changes nothing
    'git push --dry-run --force origin main',
    'git push -nf origin main',
  ])('allows %s from a feature branch', command => {
    expect(runHook(command)).toEqual({ code: 0, stderr: '' });
  });
});

describe('gh-target: other commands and malformed input (review finding 5)', () => {
  test.each([
    'npm test',
    'ls -la && echo "gh pr create" > notes.txt',
    'git status',
    'git commit -m "push --force origin main"',
    'node scripts/verify-invariants.cjs',
  ])('allows %s', command => {
    expect(runHook(command)).toEqual({ code: 0, stderr: '' });
  });

  test('ignores tools other than Bash', () => {
    const raw = JSON.stringify({ hook_event_name: 'PreToolUse', tool_name: 'Read', tool_input: { file_path: 'x' } });
    expect(runHook('', { raw }).code).toBe(0);
  });

  test.each([
    ['not json', /could not read the hook input as JSON/],
    ['null', /not a JSON object/],
    ['[]', /not a JSON object/],
    ['"Bash"', /not a JSON object/],
    [JSON.stringify({ tool_name: 'Bash' }), /no tool_input.command/],
    [JSON.stringify({ tool_name: 'Bash', tool_input: null }), /no tool_input.command/],
    [JSON.stringify({ tool_name: 'Bash', tool_input: { command: 42 } }), /no tool_input.command/],
  ])('blocks malformed input %s', (raw, message) => {
    const { code, stderr } = runHook('', { raw });
    expect(code).toBe(2);
    expect(stderr).toMatch(message);
  });

  test('inherited property names are not subcommand tables', () => {
    expect(runHook('gh constructor --help; gh pr comment 1 --repo mattpocock/skills --body test').code).toBe(2);
    expect(runHook('gh pr constructor').code).toBe(2);
    expect(runHook('gh __proto__ toString').code).toBe(2);
  });

  test('blocks instead of hanging when stdin never closes', async () => {
    const child = spawn(process.execPath, [HOOK], { env: cleanEnv, stdio: ['pipe', 'ignore', 'pipe'] });
    let stderr = '';
    child.stderr.on('data', chunk => { stderr += chunk; });
    const started = Date.now();
    const code = await new Promise(resolve => child.on('exit', resolve));
    expect(code).toBe(2);
    expect(stderr).toMatch(/timed out reading the hook input/);
    expect(Date.now() - started).toBeLessThan(10000);
    child.stdin.destroy();
  }, 15000);

  test('blocks oversized input', () => {
    const raw = JSON.stringify({ tool_name: 'Bash', tool_input: { command: 'x'.repeat(1100 * 1024) } });
    const { code, stderr } = runHook('', { raw });
    expect(code).toBe(2);
    expect(stderr).toMatch(/larger than 1 MB/);
  });
});

describe('gh-default-repo: SessionStart makes apipoj/skills the gh default', () => {
  function forkClone() {
    const dir = tmp('gh-default-');
    execFileSync('git', ['init', '-q'], { cwd: dir });
    execFileSync('git', ['remote', 'add', 'origin', 'https://github.com/apipoj/skills.git'], { cwd: dir });
    execFileSync('git', ['remote', 'add', 'upstream', 'git@github.com:mattpocock/skills.git'], { cwd: dir });
    execFileSync('git', ['config', 'remote.upstream.gh-resolved', 'base'], { cwd: dir });
    return dir;
  }
  const resolved = dir => execFileSync('git', ['config', '--get-regexp', 'gh-resolved'], { cwd: dir, encoding: 'utf8' }).trim();
  const run = (dir, input) => spawnSync(process.execPath, [DEFAULT_HOOK], {
    input: input !== undefined ? input : JSON.stringify({ hook_event_name: 'SessionStart', source: 'startup', cwd: dir }),
    env: { ...cleanEnv, CLAUDE_PROJECT_DIR: dir }, encoding: 'utf8', timeout: 15000,
  });

  test('moves gh-resolved from the parent remote to origin, then is a no-op', () => {
    const dir = forkClone();
    const first = run(dir);
    expect(first.status).toBe(0);
    expect(first.stdout).toMatch(/gh default repository set to apipoj\/skills via remote "origin" \(was mattpocock\/skills\)/);
    expect(resolved(dir)).toBe('remote.origin.gh-resolved base');
    const second = run(dir);
    expect(second.status).toBe(0);
    expect(second.stdout).toBe('');
    expect(resolved(dir)).toBe('remote.origin.gh-resolved base');
  });

  const gitIn = (dir, ...args) => execFileSync('git', args, { cwd: dir, encoding: 'utf8' }).trim();

  test('finding 1: decides from the effective fetch URL and an exact github.com host', () => {
    const twoUrls = tmp('gh-default-urls-');
    gitIn(twoUrls, 'init', '-q');
    gitIn(twoUrls, 'remote', 'add', 'origin', 'https://github.com/mattpocock/skills.git');
    gitIn(twoUrls, 'config', '--add', 'remote.origin.url', 'https://github.com/apipoj/skills.git');
    gitIn(twoUrls, 'config', 'remote.origin.gh-resolved', 'base');
    expect(run(twoUrls).status).toBe(0);
    expect(resolved(twoUrls)).toBe('remote.origin.gh-resolved base');
    expect(run(twoUrls).stdout).toBe('');

    const mirror = tmp('gh-default-mirror-');
    gitIn(mirror, 'init', '-q');
    gitIn(mirror, 'remote', 'add', 'origin', 'https://mirror.example.test/github.com/apipoj/skills.git');
    expect(run(mirror).stdout).toBe('');
    expect(() => resolved(mirror)).toThrow();

    const lookalike = tmp('gh-default-host-');
    gitIn(lookalike, 'init', '-q');
    gitIn(lookalike, 'remote', 'add', 'origin', 'https://github.com.evil.test/apipoj/skills.git');
    expect(run(lookalike).stdout).toBe('');
  });

  test('accepts ssh and scp-style github.com remotes', () => {
    const dir = tmp('gh-default-ssh-');
    gitIn(dir, 'init', '-q');
    gitIn(dir, 'remote', 'add', 'fork', 'git@github.com:apipoj/skills.git');
    gitIn(dir, 'remote', 'add', 'upstream', 'ssh://git@github.com/mattpocock/skills');
    gitIn(dir, 'config', 'remote.upstream.gh-resolved', 'base');
    expect(run(dir).stdout).toMatch(/via remote "fork"/);
    expect(resolved(dir)).toBe('remote.fork.gh-resolved base');
  });

  test('finding 2: ignores GIT_CONFIG and GIT_DIR redirection and writes the clone\'s local config', () => {
    const dir = forkClone();
    const elsewhere = path.join(tmp('gh-default-sep-'), 'config');
    fs.writeFileSync(elsewhere, '[remote "origin"]\n\turl = https://github.com/apipoj/skills.git\n[remote "upstream"]\n\turl = https://github.com/mattpocock/skills.git\n\tgh-resolved = base\n');
    const before = fs.readFileSync(elsewhere, 'utf8');
    const other = forkClone();
    const result = spawnSync(process.execPath, [DEFAULT_HOOK], {
      input: JSON.stringify({ hook_event_name: 'SessionStart', cwd: dir }),
      env: { ...cleanEnv, CLAUDE_PROJECT_DIR: dir, GIT_CONFIG: elsewhere, GIT_DIR: path.join(other, '.git') },
      encoding: 'utf8', timeout: 15000,
    });
    expect(result.status).toBe(0);
    expect(fs.readFileSync(elsewhere, 'utf8')).toBe(before);
    expect(resolved(dir)).toBe('remote.origin.gh-resolved base');
    expect(resolved(other)).toBe('remote.upstream.gh-resolved base');
  });

  test('finding 3: replaces duplicate values, and keeps the old selection when the write fails', () => {
    const dup = forkClone();
    gitIn(dup, 'config', '--add', 'remote.origin.gh-resolved', 'base');
    gitIn(dup, 'config', '--add', 'remote.origin.gh-resolved', 'base');
    expect(run(dup).status).toBe(0);
    expect(resolved(dup)).toBe('remote.origin.gh-resolved base');

    const locked = forkClone();
    fs.writeFileSync(path.join(locked, '.git', 'config.lock'), '');
    expect(run(locked).status).toBe(0);
    expect(resolved(locked)).toBe('remote.upstream.gh-resolved base');
  });

  test('leaves clones without an apipoj/skills remote alone and never fails the session', () => {
    const dir = tmp('gh-default-other-');
    execFileSync('git', ['init', '-q'], { cwd: dir });
    execFileSync('git', ['remote', 'add', 'origin', 'https://github.com/someone/else.git'], { cwd: dir });
    expect(run(dir).status).toBe(0);
    expect(() => resolved(dir)).toThrow();
    expect(run(tmp('gh-default-nogit-')).status).toBe(0);
    expect(run(dir, 'not json').status).toBe(0);
  });
});
