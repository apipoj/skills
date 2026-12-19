// tests/gh-target-hook.test.js
// Runs .claude/hooks/gh-target.cjs as Claude Code does: hook JSON on stdin,
// exit 2 plus a stderr message to block, exit 0 to allow.
const { spawnSync, execFileSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const HOOK = path.join(ROOT, '.claude', 'hooks', 'gh-target.cjs');

const cleanEnv = { ...process.env };
delete cleanEnv.GH_REPO;

function makeRepo(branch) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'gh-target-'));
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
  const result = spawnSync(process.execPath, [HOOK], { input, env, encoding: 'utf8' });
  return { code: result.status, stderr: result.stderr };
}

const REPO_FIX = 'add --repo apipoj/skills (this repo is a fork of mattpocock/skills)';

describe('gh-target hook: GitHub writes must name apipoj/skills', () => {
  test.each([
    'gh pr create --base main --title t --body b',
    'gh pr merge 12 --squash',
    'gh pr comment 12 --body "looks good"',
    'gh pr edit 12 --add-label x',
    'gh pr close 12',
    'gh pr review 12 --approve',
    'gh issue create --title t --body b',
    'gh issue comment 3 --body b',
    'gh issue edit 3 --title t',
    'gh issue close 3',
    'gh release create v1.0.0',
    'gh release edit v1.0.0 --draft=false',
    'gh release delete v1.0.0 --yes',
    'gh repo edit --description d',
    'git add -A && gh pr create --fill',
    'gh pr create --repo mattpocock/skills --fill',
    'bash -c "gh pr comment 1 --body hi"',
  ])('rejects %s', command => {
    const { code, stderr } = runHook(command);
    expect(code).toBe(2);
    expect(stderr).toContain(REPO_FIX);
  });

  test.each([
    'gh pr create --repo apipoj/skills --base main --fill',
    'gh pr create -R apipoj/skills --fill',
    'gh pr create --repo=apipoj/skills --fill',
    'GH_REPO=apipoj/skills gh pr create --fill',
    'export GH_REPO=apipoj/skills; gh pr merge 12 --squash',
    'env GH_REPO=apipoj/skills gh issue comment 3 --body b',
    'gh pr comment https://github.com/apipoj/skills/pull/12 --body b',
    'gh release create v1.0.0 --repo apipoj/skills',
  ])('allows %s', command => {
    expect(runHook(command)).toEqual({ code: 0, stderr: '' });
  });

  test.each([
    'gh pr view 12',
    'gh pr list',
    'gh pr diff 12',
    'gh pr checks 12',
    'gh pr status',
    'gh issue view 3',
    'gh issue list',
    'gh release view v1.0.0',
    'gh repo view',
    'gh run list',
    'gh api repos/{owner}/{repo}/pulls',
    'gh api graphql -f query="query { viewer { login } }"',
  ])('lets read-only %s through', command => {
    expect(runHook(command)).toEqual({ code: 0, stderr: '' });
  });

  test('gh api writes need GH_REPO or an explicit repos/apipoj/skills endpoint', () => {
    for (const command of [
      'gh api -X POST repos/{owner}/{repo}/issues/1/comments -f body=hi',
      'gh api repos/{owner}/{repo}/issues/1/comments -f body=hi',
      'gh api --method=DELETE repos/mattpocock/skills/issues/comments/1',
      'gh api graphql -f query="mutation { addStar(input: {}) { clientMutationId } }"',
    ]) {
      const { code, stderr } = runHook(command);
      expect([command, code]).toEqual([command, 2]);
      expect(stderr).toContain('GH_REPO=apipoj/skills');
    }
    for (const command of [
      'gh api -X POST repos/apipoj/skills/issues/1/comments -f body=hi',
      'GH_REPO=apipoj/skills gh api -X PATCH repos/{owner}/{repo}/pulls/1 -f title=t',
    ]) {
      expect([command, runHook(command).code]).toEqual([command, 0]);
    }
  });

  test('GH_REPO in the session environment counts as naming the repo', () => {
    expect(runHook('gh pr create --fill', { env: { ...cleanEnv, GH_REPO: 'apipoj/skills' } }).code).toBe(0);
    expect(runHook('gh pr create --fill', { env: { ...cleanEnv, GH_REPO: 'mattpocock/skills' } }).code).toBe(2);
  });
});

describe('gh-target hook: no force push to main or master', () => {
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
  ])('rejects %s', command => {
    const { code, stderr } = runHook(command);
    expect(code).toBe(2);
    expect(stderr).toMatch(/push your own branch and open a pull request/);
  });

  test('rejects a bare force push while main is checked out', () => {
    expect(runHook('git push --force', { cwd: mainRepo }).code).toBe(2);
    expect(runHook('git push --force-with-lease origin HEAD', { cwd: mainRepo }).code).toBe(2);
  });

  test.each([
    'git push --force-with-lease origin feature/x',
    'git push --force-with-lease',
    'git push -f origin HEAD',
    'git push origin main',
    'git push -u origin feature/x',
    'git push origin feature/x:main',
  ])('allows %s from a feature branch', command => {
    expect(runHook(command)).toEqual({ code: 0, stderr: '' });
  });
});

describe('gh-target hook: everything else passes', () => {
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

  test('blocks when the hook input is not JSON', () => {
    const { code, stderr } = runHook('', { raw: 'not json' });
    expect(code).toBe(2);
    expect(stderr).toMatch(/could not read the hook input/);
  });
});
