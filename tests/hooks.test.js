#!/usr/bin/env node

const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const root = path.join(__dirname, '..');
const { isShellSafe } = require('../hooks/engineering-principles-config');
const { filterSkillBodyForMode } = require('../hooks/engineering-principles-instructions');

assert.equal(isShellSafe('C:\\Users\\x\\.claude\\plugins\\engineering-principles\\hooks\\engineering-principles-statusline.ps1'), true);
assert.equal(isShellSafe('/home/u/.claude/plugins/engineering-principles/hooks/engineering-principles-statusline.sh'), true);
assert.equal(isShellSafe('/tmp/a"&calc.exe&"/x.sh'), false);
assert.equal(isShellSafe('/tmp/$(calc)/x.sh'), false);
assert.equal(isShellSafe('/tmp/a;rm -rf/x.sh'), false);

// Mode filtering keeps only the active mode's row of the Modes table.
const skillBody = fs.readFileSync(
  path.join(root, 'skills', 'engineering-principles', 'SKILL.md'), 'utf8');
const standardBody = filterSkillBodyForMode(skillBody, 'standard');
assert.match(standardBody, /\|\s*\*\*standard\*\*\s*\|/);
assert.doesNotMatch(standardBody, /\|\s*\*\*strict\*\*\s*\|/);
assert.doesNotMatch(standardBody, /\|\s*\*\*light\*\*\s*\|/);
const strictBody = filterSkillBodyForMode(skillBody, 'strict');
assert.match(strictBody, /\|\s*\*\*strict\*\*\s*\|/);
assert.doesNotMatch(strictBody, /\|\s*\*\*standard\*\*\s*\|/);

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
delete process.env.XDG_CONFIG_HOME;
delete process.env.ENGINEERING_PRINCIPLES_DEFAULT_MODE;

const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'engineering-principles-hooks-'));
process.on('exit', () => fs.rmSync(temp, { recursive: true, force: true }));

const home = path.join(temp, 'home');
const xdg = path.join(temp, 'xdg');
const pluginData = path.join(temp, 'plugin-data');
fs.mkdirSync(home, { recursive: true });

const isWindows = process.platform === 'win32';
const wrapperName = isWindows ? 'statusline.ps1' : 'statusline.sh';
const wrapperPath = path.join(xdg, 'engineering-principles', wrapperName);

const codexEnv = {
  HOME: home,
  USERPROFILE: home,
  XDG_CONFIG_HOME: xdg,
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
assert.doesNotMatch(
  output.hookSpecificOutput.additionalContext,
  /STATUSLINE SETUP NEEDED/,
  'Codex sessions must not receive the Claude statusline nudge',
);

// A real switch injects the new mode's full contract, not just the label.
result = run(
  'engineering-principles-mode-tracker.js',
  codexEnv,
  JSON.stringify({ prompt: '@engineering-principles light' }),
);
assert.equal(result.status, 0, result.stderr);
assert.equal(fs.readFileSync(codexState, 'utf8'), 'light');
output = JSON.parse(result.stdout);
assert.equal(output.systemMessage, 'ENGINEERING_PRINCIPLES:LIGHT');
assert.match(output.hookSpecificOutput.additionalContext, /MODE CHANGED - mode: light/);
assert.match(
  output.hookSpecificOutput.additionalContext,
  /Build verifiable changes/,
  'a mode switch must deliver the new mode instructions',
);
assert.match(output.hookSpecificOutput.additionalContext, /\|\s*\*\*light\*\*\s*\|/);

// Repeating the current mode does not re-inject the full skill text.
result = run(
  'engineering-principles-mode-tracker.js',
  codexEnv,
  JSON.stringify({ prompt: '/ep light' }),
);
assert.equal(result.status, 0, result.stderr);
output = JSON.parse(result.stdout);
assert.match(output.hookSpecificOutput.additionalContext, /MODE CHANGED - mode: light/);
assert.doesNotMatch(output.hookSpecificOutput.additionalContext, /Build verifiable changes/);

// A typo must not silently downgrade the mode.
result = run(
  'engineering-principles-mode-tracker.js',
  codexEnv,
  JSON.stringify({ prompt: '/ep sctrict' }),
);
assert.equal(result.status, 0, result.stderr);
assert.equal(fs.readFileSync(codexState, 'utf8'), 'light', 'invalid mode must keep current state');
output = JSON.parse(result.stdout);
assert.match(output.hookSpecificOutput.additionalContext, /unrecognized mode "sctrict"/);
assert.match(output.hookSpecificOutput.additionalContext, /Keeping mode: light/);

// Trailing punctuation is not a reason to ignore an "off".
result = run(
  'engineering-principles-mode-tracker.js',
  codexEnv,
  JSON.stringify({ prompt: '/engineering-principles off!' }),
);
assert.equal(result.status, 0, result.stderr);
assert.equal(fs.readFileSync(codexState, 'utf8'), 'off');
output = JSON.parse(result.stdout);
assert.equal(output.systemMessage, 'ENGINEERING_PRINCIPLES:OFF');

// The bare command means "standard", matching the shipped command templates,
// even when the configured default is something else.
result = run(
  'engineering-principles-mode-tracker.js',
  codexEnv,
  JSON.stringify({ prompt: '/engineering-principles' }),
);
assert.equal(result.status, 0, result.stderr);
assert.equal(fs.readFileSync(codexState, 'utf8'), 'standard');

// "normal mode" persists an explicit off instead of deleting state, so
// resume/compact reactivation keeps the session off.
result = run(
  'engineering-principles-mode-tracker.js',
  codexEnv,
  JSON.stringify({ prompt: 'normal mode' }),
);
assert.equal(result.status, 0, result.stderr);
assert.equal(fs.readFileSync(codexState, 'utf8'), 'off');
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
  XDG_CONFIG_HOME: xdg,
  ENGINEERING_PRINCIPLES_DEFAULT_MODE: 'standard',
};
const claudeState = path.join(home, '.claude', '.engineering-principles-active');

result = run('engineering-principles-activate.js', claudeEnv);
assert.equal(result.status, 0, result.stderr);
assert.equal(fs.readFileSync(claudeState, 'utf8'), 'standard');

// First startup with no statusLine configured: nudge names the real settings
// path and points at a stable wrapper that survives plugin updates.
assert.match(result.stdout, /STATUSLINE SETUP NEEDED/);
assert.ok(
  result.stdout.includes(path.join(home, '.claude', 'settings.json')),
  'nudge must name the actual settings.json path',
);
// The suggested command is JSON-embedded, so backslashes appear escaped.
assert.ok(
  result.stdout.includes(JSON.stringify(wrapperPath).slice(1, -1)),
  'nudge must point at the stable wrapper',
);
const wrapper = fs.readFileSync(wrapperPath, 'utf8');
assert.ok(
  wrapper.includes(isWindows ? 'engineering-principles-statusline.ps1' : 'engineering-principles-statusline.sh'),
  'wrapper must dispatch to the shipped statusline script',
);

// resume/compact re-injects the persisted mode instead of resetting to the
// default, and does not repeat the statusline nudge.
fs.writeFileSync(claudeState, 'strict');
result = run('engineering-principles-activate.js', claudeEnv, JSON.stringify({ source: 'resume' }));
assert.equal(result.status, 0, result.stderr);
assert.match(result.stdout, /ENGINEERING PRINCIPLES ACTIVE - mode: strict/);
assert.doesNotMatch(result.stdout, /STATUSLINE SETUP NEEDED/);
assert.equal(fs.readFileSync(claudeState, 'utf8'), 'strict', 'resume must not clobber the chosen mode');

result = run('engineering-principles-activate.js', claudeEnv, JSON.stringify({ source: 'compact' }));
assert.equal(result.status, 0, result.stderr);
assert.match(result.stdout, /ENGINEERING PRINCIPLES ACTIVE - mode: strict/);
assert.equal(fs.readFileSync(claudeState, 'utf8'), 'strict', 'compact must not clobber the chosen mode');

// An explicit in-session off survives resume/compact...
fs.writeFileSync(claudeState, 'off');
result = run('engineering-principles-activate.js', claudeEnv, JSON.stringify({ source: 'compact' }));
assert.equal(result.status, 0, result.stderr);
assert.equal(result.stdout, '', 'a persisted off must not re-inject instructions');
assert.equal(fs.readFileSync(claudeState, 'utf8'), 'off');

// ...while a fresh session starts over from the configured default.
result = run('engineering-principles-activate.js', claudeEnv, JSON.stringify({ source: 'startup' }));
assert.equal(result.status, 0, result.stderr);
assert.match(result.stdout, /ENGINEERING PRINCIPLES ACTIVE - mode: standard/);
assert.equal(fs.readFileSync(claudeState, 'utf8'), 'standard');

fs.writeFileSync(claudeState, 'strict');
result = run('engineering-principles-activate.js', claudeEnv, JSON.stringify({ source: 'clear' }));
assert.equal(result.status, 0, result.stderr);
assert.equal(fs.readFileSync(claudeState, 'utf8'), 'standard', '/clear starts a fresh conversation at the default mode');

// Default off keeps session start silent (no stray "OK" in model context).
result = run('engineering-principles-activate.js', {
  ...claudeEnv,
  ENGINEERING_PRINCIPLES_DEFAULT_MODE: 'off',
});
assert.equal(result.status, 0, result.stderr);
assert.equal(result.stdout, '', 'mode off must inject nothing into context');
assert.equal(fs.existsSync(claudeState), false);

const home2 = path.join(temp, 'home2');
fs.mkdirSync(home2, { recursive: true });
const customConfigDir = path.join(temp, 'custom-claude');
result = run('engineering-principles-activate.js', {
  HOME: home2,
  USERPROFILE: home2,
  XDG_CONFIG_HOME: xdg,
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
assert.ok(
  result.stdout.includes(path.join(customConfigDir, 'settings.json')),
  'nudge must respect CLAUDE_CONFIG_DIR instead of hardcoding ~/.claude',
);

const copilotData = path.join(temp, 'copilot-data');
const codexData = path.join(temp, 'codex-data-shadow');
result = run('engineering-principles-activate.js', {
  HOME: home,
  USERPROFILE: home,
  XDG_CONFIG_HOME: xdg,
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
    XDG_CONFIG_HOME: xdg,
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
// Copilot documents userPromptSubmitted output as ignored, so the tracker
// stays silent there; the switch reaches subagents through the state file.
output = JSON.parse(result.stdout);
assert.deepEqual(output, {});

// Copilot subagents receive the persisted mode via subagentStart.
result = run('engineering-principles-subagent.js', {
  HOME: home,
  USERPROFILE: home,
  COPILOT_PLUGIN_DATA: copilotData,
});
assert.equal(result.status, 0, result.stderr);
output = JSON.parse(result.stdout);
assert.match(
  output.additionalContext,
  /ENGINEERING PRINCIPLES ACTIVE - mode: strict/,
  'copilot subagents must inherit the switched mode',
);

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

fs.writeFileSync(subFlag, 'off');
result = run('engineering-principles-subagent.js', subEnv);
assert.equal(result.status, 0, result.stderr);
assert.equal(result.stdout, '', 'SubagentStart must stay silent when the session is off');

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
