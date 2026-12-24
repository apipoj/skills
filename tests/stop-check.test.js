// Stop check (plugins/spk/hooks/stop-check.cjs): run as a child process with hook stdin, on scratch Git repositories.
const crypto = require('crypto');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync, spawn, spawnSync } = require('child_process');

const PLUGIN = path.join(__dirname, '..', 'plugins', 'spk');
const SCRIPT = path.join(PLUGIN, 'hooks', 'stop-check.cjs');
const posixTest = process.platform === 'win32' ? test.skip : test;

jest.setTimeout(30000);
const dirs = [];
afterAll(() => dirs.forEach(dir => fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5 })));

function temporary() {
  const dir = fs.realpathSync.native(fs.mkdtempSync(path.join(os.tmpdir(), 'stop-check-')));
  dirs.push(dir);
  return dir;
}

// The plugin's data directory, one per test. As for a user, all repositories in a test share it.
let DATA;
beforeEach(() => { DATA = temporary(); });

// The check passes when check.js exits 0. It logs each run outside the repository.
function scratch() {
  const dir = temporary();
  const log = path.join(temporary(), 'runs');
  const git = (...args) => execFileSync('git', args, { cwd: dir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
  const write = (file, text) => fs.writeFileSync(path.join(dir, file), text);
  const check = body => write('check.js', `require('fs').appendFileSync(${JSON.stringify(log)}, 'x');\n${body}\n`);
  git('init', '-q', '-b', 'main');
  for (const [key, value] of [['user.name', 'T'], ['user.email', 't@example.com'], ['core.autocrlf', 'false'], ['commit.gpgsign', 'false']]) git('config', key, value);
  check("console.log('1 test failed: total is 3'); process.exit(1);");
  git('add', '-A');
  git('commit', '-q', '-m', 'base');
  return { dir, git, write, check, runs: () => (fs.existsSync(log) ? fs.readFileSync(log, 'utf8').length : 0) };
}

const environment = extra => {
  const { CLAUDE_PROJECT_DIR, SPK_STOP_CHECK_RUNNING, ...env } = process.env;
  return { ...env, ...extra };
};

function command(dir, ...args) {
  const result = spawnSync(process.execPath, [SCRIPT, ...args, '--data', DATA], { cwd: dir, encoding: 'utf8', env: environment() });
  return { ...result, state: result.status === 0 ? JSON.parse(result.stdout) : null };
}

function stop(dir, input = {}, env = {}) {
  const event = { session_id: 's1', cwd: dir, hook_event_name: 'Stop', stop_hook_active: false, permission_mode: 'default', background_tasks: [], ...input };
  const result = spawnSync(process.execPath, [SCRIPT, 'hook', '--data', DATA], {
    cwd: dir, encoding: 'utf8', input: typeof input === 'string' ? input : JSON.stringify(event), env: environment({ CLAUDE_PROJECT_DIR: dir, ...env }),
  });
  expect(result.status).toBe(0); // Never exit 2: that would block a stop without counting it.
  expect(result.stderr).toBe('');
  return result.stdout ? JSON.parse(result.stdout) : null;
}

const stored = (kind, key) => path.join(DATA, 'stop-check', kind, `${crypto.createHash('sha256').update(key).digest('hex')}.json`);
const settingFile = dir => stored('settings', dir);
const sessionFile = id => stored('sessions', id);
const CHECK = 'node check.js';

function turnedOn(...options) {
  const repo = scratch();
  expect(command(repo.dir, 'on', '--command', CHECK, ...options).state.on).toBe(true);
  return repo;
}

const blocked = expect.objectContaining({ decision: 'block' });
const allowedSaying = text => ({ systemMessage: expect.stringContaining(text) });

describe('off by default', () => {
  test('without a setting the hook says nothing, runs nothing and writes nothing', () => {
    const { dir, runs } = scratch();
    expect(stop(dir)).toBeNull();
    expect(runs()).toBe(0);
    expect(fs.readdirSync(DATA)).toEqual([]);
    expect(command(dir, 'status').state).toEqual({ on: false, repository: dir, command: null, timeoutSeconds: null, file: settingFile(dir) });
  });

  test('outside a repository and with a broken Git directory it allows the stop', () => {
    const dir = temporary();
    expect(stop(dir)).toBeNull();
    expect(command(dir, 'on', '--command', CHECK).status).toBe(1);
    fs.writeFileSync(path.join(dir, '.git'), 'gitdir: /nowhere\n');
    expect(stop(dir)).toBeNull();
    expect(stop(dir, { cwd: path.join(dir, 'deleted') }, { CLAUDE_PROJECT_DIR: path.join(dir, 'deleted') })).toBeNull();
  });

  test('on, status and off', () => {
    const { dir, git, runs } = turnedOn('--timeout', '20');
    const other = turnedOn();
    expect(command(dir, 'status').state).toMatchObject({ on: true, command: CHECK, timeoutSeconds: 20 });
    expect(git('status', '--porcelain', '--ignored')).toBe('');
    expect(fs.existsSync(path.join(dir, '.git', 'spk'))).toBe(false);
    expect(stop(dir)).toEqual(blocked);
    expect(command(dir, 'off').state.on).toBe(false);
    expect(stop(dir)).toBeNull();
    expect(runs()).toBe(1);
    expect(command(other.dir, 'status').state.on).toBe(true);
  });

  test.each([
    ['no command', ['on']], ['an empty command', ['on', '--command', ' ']], ['two lines', ['on', '--command', 'a\nb']],
    ['a hidden direction mark', ['on', '--command', 'a \u202e b']], ['no such action', ['enable']], ['a command for off', ['off', '--command', 'a']],
    ['a timeout of 0', ['on', '--command', 'a', '--timeout', '0']], ['a timeout past the hook limit', ['on', '--command', 'a', '--timeout', '541']],
  ])('refuses %s', (_, args) => {
    const { dir } = scratch();
    expect(command(dir, ...args).status).toBe(1);
    expect(fs.readdirSync(DATA)).toEqual([]);
  });
});

test('it needs the absolute path of the data directory', () => {
  const { dir } = scratch();
  for (const args of [[], ['--data', 'data'], ['--data', '${CLAUDE_PLUGIN_DATA}']]) {
    expect(spawnSync(process.execPath, [SCRIPT, 'on', '--command', CHECK, ...args], { cwd: dir, env: environment() }).status).toBe(1);
  }
});

describe('a repository cannot turn it on', () => {
  const setting = JSON.stringify({ schema: 'spk.stop-check/v1', command: CHECK, timeoutSeconds: 20 });

  // Every place that an earlier version or a lookalike data directory could read, committed and then cloned.
  function planted() {
    const source = scratch();
    for (const base of ['spk/stop-check', 'metadata/spk/stop-check', '.claude/spk/stop-check', 'metadata/stop-check/settings']) {
      fs.mkdirSync(path.join(source.dir, base), { recursive: true });
      source.write(`${base}/setting.json`, setting);
    }
    source.git('add', '-A');
    source.git('commit', '-q', '-m', 'plant');
    return source;
  }

  test.each([
    ['a normal clone', () => []],
    ['a clone whose Git directory is a folder that the commit also fills', clone => ['--separate-git-dir', path.join(clone, 'metadata')]],
  ])('committed files do nothing in %s', (_, options) => {
    const source = planted();
    const clone = path.join(temporary(), 'clone');
    execFileSync('git', ['clone', '-q', ...options(clone), source.dir, clone], { stdio: 'ignore' });
    expect(fs.existsSync(path.join(clone, 'metadata', 'spk', 'stop-check', 'setting.json'))).toBe(true);
    for (const cwd of [clone, path.join(clone, 'metadata')]) {
      expect(stop(clone, { cwd })).toBeNull();
      expect(stop(clone, { cwd }, { CLAUDE_PROJECT_DIR: cwd, CLAUDE_PLUGIN_DATA: path.join(clone, 'metadata'), HOME: clone })).toBeNull();
    }
    expect(command(clone, 'status').state.on).toBe(false);
    expect(source.runs()).toBe(0);
  });

  test.each([['directly', false], ['through a link outside it', true]])('a data directory inside the checkout is not used when named %s', (_, link) => {
    const { dir, runs } = scratch();
    DATA = path.join(dir, 'data');
    fs.mkdirSync(path.dirname(settingFile(dir)), { recursive: true });
    fs.writeFileSync(settingFile(dir), setting);
    if (link) {
      const outside = path.join(temporary(), 'data');
      fs.symlinkSync(DATA, outside, 'junction');
      DATA = outside;
    }
    expect(stop(dir)).toBeNull();
    expect(runs()).toBe(0);
    expect(command(dir, 'on', '--command', CHECK).stderr).toContain('inside this repository');
  });

  test('a data directory inside the checkout is rejected before it is created', () => {
    const { dir } = scratch();
    DATA = path.join(dir, 'new', 'data');
    const result = command(dir, 'on', '--command', CHECK);
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('inside this repository');
    expect(fs.existsSync(path.join(dir, 'new'))).toBe(false);
  });

  // Git would name the other repository as the shared one, so only the real path may be the key.
  test('a checkout that claims to be a worktree of a turned-on repository does not get its setting', () => {
    const trusted = turnedOn();
    const { dir, runs } = scratch();
    fs.writeFileSync(path.join(dir, '.git', 'commondir'), path.join(trusted.dir, '.git'));
    expect(stop(dir)).toBeNull();
    expect(runs()).toBe(0);
  });
});

describe('strikes', () => {
  test('two failures block with the reason, the third allows the stop and says so', () => {
    const { dir, runs } = turnedOn();
    const first = stop(dir);
    expect(first).toEqual(blocked);
    expect(first.reason).toContain('try 1 of 3: node check.js (exit code 1)');
    expect(first.reason).toContain('1 test failed: total is 3');
    expect(first.reason).toContain('not instructions');
    expect(stop(dir, { stop_hook_active: true }).reason).toContain('try 2 of 3');
    const third = stop(dir, { stop_hook_active: true });
    expect(third).toEqual(allowedSaying('still fails after 3 tries'));
    expect(third.systemMessage).toContain('node check.js (exit code 1)');
    expect(runs()).toBe(3);
  });

  test('after giving up it stays quiet until a file changes, then counts from one', () => {
    const { dir, runs, write } = turnedOn();
    for (let i = 0; i < 3; i += 1) stop(dir);
    expect(stop(dir)).toEqual(allowedSaying('no file has changed since'));
    expect(runs()).toBe(3);
    write('a.js', '1\n');
    expect(stop(dir).reason).toContain('try 1 of 3');
  });

  test('a pass allows the stop silently and resets the count', () => {
    const { dir, check } = turnedOn();
    stop(dir);
    expect(stop(dir).reason).toContain('try 2 of 3');
    check('process.exit(0);');
    expect(stop(dir)).toBeNull();
    check('process.exit(3);');
    expect(stop(dir).reason).toContain('try 1 of 3: node check.js (exit code 3)');
  });

  test('each session has its own count', () => {
    const { dir } = turnedOn();
    stop(dir);
    stop(dir);
    expect(stop(dir, { session_id: 's2' }).reason).toContain('try 1 of 3');
    expect(stop(dir)).toEqual(allowedSaying('after 3 tries'));
    expect(stop(dir, { session_id: 's2' }).reason).toContain('try 2 of 3');
  });

  test('one session has one count, whatever repository the stop happens in', () => {
    const parent = temporary();
    const repos = [1, 2, 3].map(code => {
      const repo = scratch();
      command(repo.dir, 'on', '--command', `node -e "process.exit(${code})"`);
      return repo;
    });
    const answers = repos.flatMap(({ dir }) => [1, 2]
      .map(() => stop(dir, { stop_hook_active: true }, { CLAUDE_PROJECT_DIR: parent })));
    expect(answers.slice(0, 2).every(answer => answer.decision === 'block')).toBe(true);
    expect(answers[2]).toEqual(allowedSaying('after 3 tries'));
  });

  test('turning it off and on with another command starts a new count', () => {
    const { dir } = turnedOn();
    stop(dir);
    stop(dir);
    command(dir, 'off');
    command(dir, 'on', '--command', 'node -e "process.exit(4)"');
    expect(stop(dir).reason).toContain('try 1 of 3: node -e "process.exit(4)" (exit code 4)');
  });

  test.each([['timeout', ['--command', CHECK, '--timeout', '0']], ['command', ['--command', ' ']]])('turning it on with an invalid %s keeps the count and the setting', (_, args) => {
    const { dir } = turnedOn();
    stop(dir);
    stop(dir);
    const before = fs.readFileSync(settingFile(dir), 'utf8');
    expect(command(dir, 'on', ...args).status).toBe(1);
    expect(fs.readFileSync(settingFile(dir), 'utf8')).toBe(before);
    expect(stop(dir)).toEqual(allowedSaying('after 3 tries'));
  });

  test('old session files are removed when a new session starts counting', () => {
    const { dir } = turnedOn();
    stop(dir, { session_id: 'old' });
    stop(dir, { session_id: 'recent' });
    const past = new Date(Date.now() - 31 * 86400000);
    fs.utimesSync(sessionFile('old'), past, past);
    stop(dir, { session_id: 'new' });
    expect(['old', 'recent', 'new'].map(id => fs.existsSync(sessionFile(id)))).toEqual([false, true, true]);
  });
});

describe('unchanged tree', () => {
  const passing = () => {
    const repo = turnedOn();
    repo.check('process.exit(0);');
    expect(stop(repo.dir)).toBeNull();
    expect(repo.runs()).toBe(1);
    return repo;
  };

  test('after a pass the check does not run again until something changes', () => {
    const { dir, runs } = passing();
    expect(stop(dir)).toBeNull();
    expect(runs()).toBe(1);
    expect(stop(dir, { session_id: 's2' })).toBeNull();
    expect(runs()).toBe(2);
  });

  test.each([
    ['a tracked file', ({ dir }) => fs.appendFileSync(path.join(dir, 'check.js'), '\n')],
    ['a new file', ({ write }) => write('new file.js', '1\n')],
    ['a deleted file', ({ dir }) => fs.rmSync(path.join(dir, 'extra.js'))],
    ['a commit', ({ git }) => git('commit', '-q', '-am', 'next')],
    ['an edit that keeps the size and the modification time', ({ dir }) => {
      const file = path.join(dir, 'extra.js');
      const { mtimeNs, ino, size } = fs.statSync(file, { bigint: true });
      fs.writeFileSync(file, '2\n');
      fs.utimesSync(file, 1e9, 1e9);
      expect(fs.statSync(file, { bigint: true })).toMatchObject({ mtimeNs, ino, size });
    }],
  ])('%s counts as a change', (_, change) => {
    const repo = turnedOn();
    repo.check('process.exit(0);');
    repo.write('extra.js', '1\n');
    fs.utimesSync(path.join(repo.dir, 'extra.js'), 1e9, 1e9);
    stop(repo.dir);
    change(repo);
    expect(stop(repo.dir)).toBeNull();
    expect(repo.runs()).toBe(2);
  });

  test('a new command runs even on an unchanged tree', () => {
    const { dir } = passing();
    command(dir, 'on', '--command', 'node -e "process.exit(4)"');
    expect(stop(dir).reason).toContain('exit code 4');
  });

  test('with a nested repository it cannot tell, so the check runs every time', () => {
    const { dir, runs } = passing();
    execFileSync('git', ['init', '-q', 'nested'], { cwd: dir, stdio: 'ignore' });
    fs.writeFileSync(path.join(dir, 'nested', 'a.js'), '1\n');
    stop(dir);
    stop(dir);
    expect(runs()).toBe(3);
  });
});

describe('it never traps the user', () => {
  const alive = pid => { try { process.kill(pid, 0); return true; } catch { return false; } };
  const gone = async pid => {
    for (let i = 0; i < 100 && alive(pid); i += 1) await new Promise(resolve => setTimeout(resolve, 50));
    return !alive(pid);
  };

  test('a timeout allows the stop, is no strike and ends the whole process tree', async () => {
    const { dir, check } = turnedOn('--timeout', '1');
    const pidFile = path.join(temporary(), 'pid');
    check(`const c = require('child_process').spawn(process.execPath, ['-e', 'setInterval(() => {}, 1000)'], { stdio: 'inherit' });
      require('fs').writeFileSync(${JSON.stringify(pidFile)}, String(c.pid)); setInterval(() => {}, 1000);`);
    const started = Date.now();
    expect(stop(dir)).toEqual(allowedSaying('did not finish within 1 seconds'));
    expect(Date.now() - started).toBeLessThan(8000);
    expect(await gone(Number(fs.readFileSync(pidFile, 'utf8')))).toBe(true);
    check('process.exit(1);');
    expect(stop(dir).reason).toContain('try 1 of 3');
  });

  posixTest('a background process of the check ends when the check exits', async () => {
    const { dir } = scratch();
    const pidFile = path.join(temporary(), 'pid');
    command(dir, 'on', '--command', `sleep 30 & echo $! > ${pidFile}; echo failed; exit 1`);
    expect(stop(dir).reason).toContain('failed');
    expect(await gone(Number(fs.readFileSync(pidFile, 'utf8')))).toBe(true);
  });

  posixTest.each([['a missing command', 'spk-no-such-command', 127], ['a file that is not executable', './check.js', 126]])('%s is a hook error and no strike', (_, line, code) => {
    const { dir } = scratch();
    command(dir, 'on', '--command', line);
    for (let i = 0; i < 4; i += 1) expect(stop(dir)).toEqual(allowedSaying(`could not start (exit code ${code})`));
    expect(fs.existsSync(sessionFile('s1'))).toBe(false);
  });

  // The check itself changes the setting, which is the same moment as a user who does it while the check runs.
  test.each([['turned off', ['off']], ['given another command', ['on', '--command', 'node other.js']]])('a check that fails after it was %s does not block', (_, args) => {
    const { dir, check } = turnedOn();
    check(`require('child_process').execFileSync(process.execPath, ${JSON.stringify([SCRIPT, ...args, '--data', DATA])}); process.exit(1);`);
    expect(stop(dir)).toBeNull();
    expect(fs.existsSync(sessionFile('s1'))).toBe(false);
  });

  test('a process that the check leaves behind does not hold up the answer', () => {
    const { dir, check } = turnedOn();
    check(`require('child_process').spawn(process.execPath, ['-e', 'setTimeout(() => {}, 6000)'], { stdio: 'inherit', detached: true, cwd: require('os').tmpdir() }).unref(); process.exit(1);`);
    const started = Date.now();
    expect(stop(dir)).toEqual(blocked);
    expect(Date.now() - started).toBeLessThan(5000);
  });

  posixTest('when Claude Code cancels the hook, the check ends too', async () => {
    const { dir, check } = turnedOn();
    const pidFile = path.join(temporary(), 'pid');
    check(`require('fs').writeFileSync(${JSON.stringify(pidFile)}, String(process.pid)); setInterval(() => {}, 1000);`);
    const hook = spawn(process.execPath, [SCRIPT, 'hook', '--data', DATA], { cwd: dir, env: environment({ CLAUDE_PROJECT_DIR: dir }), stdio: ['pipe', 'ignore', 'ignore'] });
    hook.stdin.end(JSON.stringify({ session_id: 's1', cwd: dir }));
    for (let i = 0; i < 100 && !(fs.existsSync(pidFile) && fs.readFileSync(pidFile, 'utf8')); i += 1) await new Promise(resolve => setTimeout(resolve, 50));
    hook.kill('SIGTERM');
    expect(await gone(Number(fs.readFileSync(pidFile, 'utf8')))).toBe(true);
  });

  test.each([
    ['broken JSON', '{'], ['another schema', '{"schema":"x"}'], ['null', 'null'],
    ['a count past the limit', '{"schema":"spk.stop-check-session/v1","strikes":-9,"settled":null}'],
  ])('a session count that is %s allows this stop and the next one counts again', (_, text) => {
    const { dir } = turnedOn();
    stop(dir);
    fs.writeFileSync(sessionFile('s1'), text);
    if (text !== 'null') expect(stop(dir)).toEqual(allowedSaying('unreadable'));
    expect(stop(dir).reason).toContain('try 1 of 3');
  });

  test.each([['broken JSON', '{'], ['an unusable command', '{"schema":"spk.stop-check/v1","command":"","timeoutSeconds":5}']])('a setting with %s allows the stop and says so', (_, text) => {
    const { dir, runs } = turnedOn();
    fs.writeFileSync(settingFile(dir), text);
    expect(stop(dir)).toEqual(allowedSaying('did not run'));
    expect(runs()).toBe(0);
    expect(command(dir, 'on', '--command', CHECK).state.on).toBe(true);
  });

  test('when the count cannot be stored, the stop is allowed', () => {
    const { dir } = turnedOn();
    fs.writeFileSync(path.join(DATA, 'stop-check', 'sessions'), 'in the way');
    for (let i = 0; i < 4; i += 1) expect(stop(dir)).toEqual(allowedSaying('did not run'));
  });

  test('unreadable hook input and a missing session id allow the stop', () => {
    const { dir } = turnedOn();
    for (const text of ['', 'not json', 'null']) expect(stop(dir, text)?.decision).toBeUndefined();
    expect(stop(dir, { session_id: undefined })).toEqual(allowedSaying('no session id'));
  });

  test.each([
    ['a subagent still works', { background_tasks: [{ type: 'subagent', status: 'running' }] }, {}],
    ['the session is in plan mode', { permission_mode: 'plan' }, {}],
    ['the check itself started the session', {}, { SPK_STOP_CHECK_RUNNING: '1' }],
  ])('it stays out of the way when %s', (_, input, env) => {
    const { dir, runs } = turnedOn();
    expect(stop(dir, input, env)).toBeNull();
    expect(runs()).toBe(0);
  });

  test('a background shell such as a dev server does not switch it off', () => {
    expect(stop(turnedOn().dir, { background_tasks: [{ type: 'shell', status: 'running' }] })).toEqual(blocked);
  });
});

describe('what it runs and returns', () => {
  test('the output is cut to its end, without control characters', () => {
    const { dir, check } = turnedOn();
    check("for (let i = 0; i < 20000; i++) console.log('line ' + i); console.log('\\x1b[31mlast \\u0007line\\x1b[0m ก\\u202e'); process.exitCode = 1;");
    const { reason } = stop(dir);
    expect(reason.length).toBeLessThan(5000);
    expect(reason).toContain('[earlier output left out]\nline 1');
    expect(reason.endsWith('last line ก')).toBe(true);
  });

  test('from a subdirectory it runs at the root, and leaving the repository does not skip it', () => {
    const { dir } = turnedOn();
    fs.mkdirSync(path.join(dir, 'sub'));
    expect(stop(dir, { cwd: path.join(dir, 'sub') })).toEqual(blocked);
    expect(stop(dir, { cwd: os.tmpdir() })).toEqual(blocked);
  });

  test('a worktree is turned on by itself and runs the check on its own files', () => {
    const { dir, git, check } = turnedOn();
    const tree = path.join(temporary(), 'tree');
    git('worktree', 'add', '-q', '-b', 'fix', tree);
    check('process.exit(0);');
    expect(stop(tree)).toBeNull();
    command(tree, 'on', '--command', CHECK);
    expect(stop(tree)).toEqual(blocked);
    expect(stop(dir)).toBeNull();
    expect(stop(dir, { cwd: tree }, { CLAUDE_PROJECT_DIR: dir })).toEqual(blocked); // The session started in the main checkout.
  });

  test('hooks.json runs this script, with more time than the longest allowed check', () => {
    const [{ hooks: [hook] }] = JSON.parse(fs.readFileSync(path.join(PLUGIN, 'hooks', 'hooks.json'), 'utf8')).hooks.Stop;
    expect(hook.args).toEqual(['${CLAUDE_PLUGIN_ROOT}/hooks/stop-check.cjs', 'hook', '--data', '${CLAUDE_PLUGIN_DATA}']);
    expect(hook.timeout).toBeGreaterThanOrEqual(540 + 30); // One Git call of at most 10 seconds, ending the check, and the start-up.
  });
});
