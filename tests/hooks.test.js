#!/usr/bin/env node

const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const root = path.join(__dirname, '..');
const { isShellSafe } = require('../hooks/engineering-principles-config');

assert.equal(isShellSafe('C:\\Users\\x\\.claude\\plugins\\engineering-principles\\hooks\\engineering-principles-statusline.ps1'), true);
assert.equal(isShellSafe('/home/u/.claude/plugins/engineering-principles/hooks/engineering-principles-statusline.sh'), true);
assert.equal(isShellSafe('/tmp/a"&calc.exe&"/x.sh'), false);
assert.equal(isShellSafe('/tmp/$(calc)/x.sh'), false);
assert.equal(isShellSafe('/tmp/a;rm -rf/x.sh'), false);

function run(script, env, input = '') {
  return spawnSync(process.execPath, [path.join(root, 'hooks', script)], {
    env: { ...process.env, ...env },
    input,
    encoding: 'utf8',
  });
}

delete process.env.CLAUDE_CONFIG_DIR;
delete process.env.PLUGIN_DATA;
delete process.env.COPILOT_PLUGIN_DATA;

const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'engineering-principles-hooks-'));
process.on('exit', () => fs.rmSync(temp, { recursive: true, force: true }));

const home = path.join(temp, 'home');
const pluginData = path.join(temp, 'plugin-data');
fs.mkdirSync(home, { recursive: true });

const codexEnv = {
  HOME: home,
  USERPROFILE: home,
  PLUGIN_DATA: pluginData,
  ENGINEERING_PRINCIPLES_DEFAULT_MODE: 'strict',
};
const codexState = path.join(pluginData, '.engineering-principles-active');

let result = run('engineering-principles-activate.js', codexEnv);
assert.equal(result.status, 0, result.stderr);
assert.equal(fs.readFileSync(codexState, 'utf8'), 'strict');
let output = JSON.parse(result.stdout);
assert.equal(output.systemMessage, 'ENGINEERING_PRINCIPLES:STRICT');
assert.match(
  output.hookSpecificOutput.additionalContext,
  /ENGINEERING PRINCIPLES ACTIVE - mode: strict/,
);
assert.match(output.hookSpecificOutput.additionalContext, /Every branch is surface area/);

result = run(
  'engineering-principles-mode-tracker.js',
  codexEnv,
  JSON.stringify({ prompt: '@engineering-principles light' }),
);
assert.equal(result.status, 0, result.stderr);
assert.equal(fs.readFileSync(codexState, 'utf8'), 'light');
output = JSON.parse(result.stdout);
assert.equal(output.systemMessage, 'ENGINEERING_PRINCIPLES:LIGHT');

result = run(
  'engineering-principles-mode-tracker.js',
  codexEnv,
  JSON.stringify({ prompt: '/ep standard' }),
);
assert.equal(result.status, 0, result.stderr);
assert.equal(fs.readFileSync(codexState, 'utf8'), 'standard');
output = JSON.parse(result.stdout);
assert.equal(output.systemMessage, 'ENGINEERING_PRINCIPLES:STANDARD');

result = run(
  'engineering-principles-mode-tracker.js',
  codexEnv,
  JSON.stringify({ prompt: 'normal mode' }),
);
assert.equal(result.status, 0, result.stderr);
assert.equal(fs.existsSync(codexState), false);
output = JSON.parse(result.stdout);
assert.equal(output.systemMessage, 'ENGINEERING_PRINCIPLES:OFF');

result = run('engineering-principles-mode-tracker.js', codexEnv, JSON.stringify({ prompt: '@engineering-principles light' }));
assert.equal(result.status, 0, result.stderr);
assert.equal(fs.readFileSync(codexState, 'utf8'), 'light');

result = run(
  'engineering-principles-mode-tracker.js',
  codexEnv,
  JSON.stringify({ prompt: 'add a normal mode toggle next to dark mode' }),
);
assert.equal(result.status, 0, result.stderr);
assert.equal(
  fs.readFileSync(codexState, 'utf8'),
  'light',
  'incidental "normal mode" in a request must not turn engineering principles off',
);

const claudeEnv = {
  HOME: home,
  USERPROFILE: home,
  ENGINEERING_PRINCIPLES_DEFAULT_MODE: 'standard',
};

result = run('engineering-principles-activate.js', claudeEnv);
assert.equal(result.status, 0, result.stderr);
assert.equal(
  fs.readFileSync(path.join(home, '.claude', '.engineering-principles-active'), 'utf8'),
  'standard',
);

const home2 = path.join(temp, 'home2');
fs.mkdirSync(home2, { recursive: true });
const customConfigDir = path.join(temp, 'custom-claude');
result = run('engineering-principles-activate.js', {
  HOME: home2,
  USERPROFILE: home2,
  CLAUDE_CONFIG_DIR: customConfigDir,
  ENGINEERING_PRINCIPLES_DEFAULT_MODE: 'light',
});
assert.equal(result.status, 0, result.stderr);
assert.equal(
  fs.readFileSync(path.join(customConfigDir, '.engineering-principles-active'), 'utf8'),
  'light',
);
assert.equal(
  fs.existsSync(path.join(home2, '.claude', '.engineering-principles-active')),
  false,
  'flag must not land in ~/.claude when CLAUDE_CONFIG_DIR is set',
);

const copilotData = path.join(temp, 'copilot-data');
const codexData = path.join(temp, 'codex-data-shadow');
result = run('engineering-principles-activate.js', {
  HOME: home,
  USERPROFILE: home,
  COPILOT_PLUGIN_DATA: copilotData,
  PLUGIN_DATA: codexData,
  ENGINEERING_PRINCIPLES_DEFAULT_MODE: 'standard',
});
assert.equal(result.status, 0, result.stderr);
assert.equal(fs.readFileSync(path.join(copilotData, '.engineering-principles-active'), 'utf8'), 'standard');
assert.equal(
  fs.existsSync(path.join(codexData, '.engineering-principles-active')),
  false,
  'copilot hooks must not write mode state to codex PLUGIN_DATA',
);
output = JSON.parse(result.stdout);
assert.match(output.additionalContext, /ENGINEERING PRINCIPLES ACTIVE - mode: standard/);

result = run(
  'engineering-principles-mode-tracker.js',
  {
    HOME: home,
    USERPROFILE: home,
    COPILOT_PLUGIN_DATA: copilotData,
    PLUGIN_DATA: codexData,
  },
  JSON.stringify({ prompt: '/engineering-principles strict' }),
);
assert.equal(result.status, 0, result.stderr);
assert.equal(fs.readFileSync(path.join(copilotData, '.engineering-principles-active'), 'utf8'), 'strict');
assert.equal(
  fs.existsSync(path.join(codexData, '.engineering-principles-active')),
  false,
  'copilot mode tracker must keep codex PLUGIN_DATA untouched',
);
output = JSON.parse(result.stdout);
assert.deepEqual(output, {});

const subHome = path.join(temp, 'sub-home');
const subFlag = path.join(subHome, '.claude', '.engineering-principles-active');
fs.mkdirSync(path.dirname(subFlag), { recursive: true });
const subEnv = { HOME: subHome, USERPROFILE: subHome };

fs.writeFileSync(subFlag, 'standard');
result = run('engineering-principles-subagent.js', subEnv);
assert.equal(result.status, 0, result.stderr);
output = JSON.parse(result.stdout);
assert.equal(output.hookSpecificOutput.hookEventName, 'SubagentStart');
assert.match(
  output.hookSpecificOutput.additionalContext,
  /ENGINEERING PRINCIPLES ACTIVE - mode: standard/,
);

fs.unlinkSync(subFlag);
result = run('engineering-principles-subagent.js', subEnv);
assert.equal(result.status, 0, result.stderr);
assert.equal(result.stdout, '', 'SubagentStart must stay silent when the mode flag is absent');

const subCodex = path.join(temp, 'sub-codex');
fs.mkdirSync(subCodex, { recursive: true });
fs.writeFileSync(path.join(subCodex, '.engineering-principles-active'), 'standard');
result = run('engineering-principles-subagent.js', { HOME: subHome, USERPROFILE: subHome, PLUGIN_DATA: subCodex });
assert.equal(result.status, 0, result.stderr);
output = JSON.parse(result.stdout);
assert.equal(output.systemMessage, 'ENGINEERING_PRINCIPLES:STANDARD');
assert.equal(output.hookSpecificOutput.hookEventName, 'SubagentStart');
assert.match(output.hookSpecificOutput.additionalContext, /ENGINEERING PRINCIPLES ACTIVE - mode: standard/);

console.log('hook compatibility checks passed');
