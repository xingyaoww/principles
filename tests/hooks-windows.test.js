#!/usr/bin/env node
// Claude Code runs hook commands under Git Bash on Windows, falling back to
// PowerShell only when Git Bash is absent. That fallback rejects POSIX guard
// syntax (command -v, &&, redirects), so the shared commands must stay
// compatible with both shells. The hooks also have to point at scripts that
// actually ship in hooks/, and the failure policy is deliberate: SessionStart
// surfaces a missing node/crash once per session, while the per-prompt and
// subagent hooks swallow failures so a broken install cannot spam every turn.

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const HOOKS_JSON = 'hooks/claude-codex-hooks.json';
const HOST_PLUGIN_MANIFESTS = [
  '.claude-plugin/plugin.json',
  '.codex-plugin/plugin.json',
];
// PowerShell 5.1 rejects these POSIX shell guards when a host runs `command`.
const POSIX_GUARD_SYNTAX = /\bcommand\s+-v\b|&&|\|\||>\/dev\/null|2>&1/;
// Pull the hooks/<script> a command launches, so we can check it exists.
const HOOK_SCRIPT = /hooks[\\/]([\w.-]+\.(?:js|mjs|cjs|ps1|sh))/;

// Read inside each case so a missing/malformed file fails as a clean assertion,
// not a load-time crash.
function hookConfig() {
  return JSON.parse(fs.readFileSync(path.join(root, HOOKS_JSON), 'utf8')).hooks;
}

function commandsFor(event) {
  return hookConfig()[event]
    .flatMap((entry) => entry.hooks)
    .map((h) => h.command)
    .filter(Boolean);
}

function allHooks() {
  return Object.values(hookConfig())
    .flat()
    .flatMap((entry) => entry.hooks);
}

test('hook commands avoid POSIX-only guard syntax', () => {
  const commands = allHooks().map((h) => h.command).filter(Boolean);
  assert.ok(commands.length > 0, 'expected at least one command entry');
  for (const cmd of commands) {
    assert.doesNotMatch(cmd, POSIX_GUARD_SYNTAX, `command uses POSIX-only guard syntax: ${cmd}`);
  }
});

test('no hook uses the unsupported commandWindows field', () => {
  // commandWindows is not part of the Claude Code hooks schema; hosts would
  // silently ignore it while tests certify dead config.
  for (const hook of allHooks()) {
    assert.equal(hook.commandWindows, undefined, 'commandWindows is not a real hooks field');
  }
});

test('per-prompt and subagent hooks stay non-blocking', () => {
  for (const event of ['UserPromptSubmit', 'SubagentStart']) {
    const commands = commandsFor(event);
    assert.ok(commands.length > 0, `expected at least one ${event} command`);
    for (const cmd of commands) {
      assert.match(cmd, /;\s*exit 0$/, `${event} must swallow failures instead of spamming every turn: ${cmd}`);
    }
  }
});

test('SessionStart surfaces failures instead of swallowing them', () => {
  const commands = commandsFor('SessionStart');
  assert.ok(commands.length > 0, 'expected at least one SessionStart command');
  for (const cmd of commands) {
    assert.doesNotMatch(cmd, /exit 0/, `a missing node or crashed hook must be visible once per session: ${cmd}`);
  }
});

test('every hook command points at a script that ships in hooks/', () => {
  for (const hook of allHooks()) {
    for (const cmd of [hook.command].filter(Boolean)) {
      const match = cmd.match(HOOK_SCRIPT);
      assert.ok(match, `cannot find a hooks/ script in command: ${cmd}`);
      const script = path.join(root, 'hooks', match[1]);
      assert.ok(fs.existsSync(script), `command references a missing hook script: ${match[1]}`);
    }
  }
});

test('Claude and Codex manifests point at the shared hook config', () => {
  for (const rel of HOST_PLUGIN_MANIFESTS) {
    const manifest = JSON.parse(fs.readFileSync(path.join(root, rel), 'utf8'));
    assert.equal(manifest.hooks, `./${HOOKS_JSON}`, `${rel} must not rely on root hooks auto-discovery`);
  }
});
