#!/usr/bin/env node
// Mechanical enforcement of the repo's own rules ("enforce mechanically, not
// rhetorically"): the skill stays a map with resolvable references, the
// injected context stays small, hook manifests stay consistent with the
// documented failure policy, and every host manifest agrees on the name.

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const skillDir = path.join(root, 'skills', 'principles');
const skill = fs.readFileSync(path.join(skillDir, 'SKILL.md'), 'utf8');

test('SKILL.md is named principles and demands to be read', () => {
  assert.match(skill, /^name: principles$/m);
  assert.match(skill, /^description: .*[Ee]very coding agent.*must read/m);
});

test('every roadmap reference resolves, and every reference file is on the roadmap', () => {
  const linked = [...skill.matchAll(/\((references\/[\w./-]+\.md)\)/g)].map((m) => m[1]);
  assert.ok(linked.length >= 3, 'the roadmap must point at the reference files');
  for (const rel of linked) {
    assert.ok(fs.existsSync(path.join(skillDir, rel)), `SKILL.md links a missing file: ${rel}`);
  }
  for (const file of fs.readdirSync(path.join(skillDir, 'references'))) {
    assert.ok(linked.includes(`references/${file}`), `references/${file} is not linked from SKILL.md`);
  }
});

test('the always-on injection stays a map, not a manual', () => {
  const { getContext } = require('../hooks/inject');
  const context = getContext();
  assert.ok(
    context.length < 6000,
    `injected context is ${context.length} chars; keep the always-on text small and move depth into references/`,
  );
});

test('the per-prompt nudge stays a one-liner', () => {
  const { getNudge } = require('../hooks/learn');
  const nudge = getNudge();
  assert.ok(
    nudge.length < 500,
    `nudge is ${nudge.length} chars; it rides along with every user message — move detail into references/upstreaming.md`,
  );
});

test('hook commands: session start fails loudly, subagent stays quiet', () => {
  const config = JSON.parse(fs.readFileSync(path.join(root, 'hooks', 'claude-codex-hooks.json'), 'utf8')).hooks;
  const commands = (event) => config[event].flatMap((e) => e.hooks).map((h) => h.command);
  for (const cmd of commands('SessionStart')) {
    assert.doesNotMatch(cmd, /exit 0/, `a missing node must be visible once per session: ${cmd}`);
  }
  for (const cmd of commands('SubagentStart')) {
    assert.match(cmd, /;\s*exit 0$/, `subagent hooks must swallow failures: ${cmd}`);
  }
  for (const cmd of commands('UserPromptSubmit')) {
    assert.match(cmd, /;\s*exit 0$/, `per-prompt hooks must swallow failures — session start already reports a missing node: ${cmd}`);
  }
  for (const hook of Object.values(config).flat().flatMap((e) => e.hooks)) {
    assert.equal(hook.commandWindows, undefined, 'commandWindows is not a real hooks field');
    const match = hook.command.match(/hooks[\\/]([\w.-]+\.js)/);
    assert.ok(match && fs.existsSync(path.join(root, 'hooks', match[1])),
      `command references a missing script: ${hook.command}`);
    // PowerShell 5.1 (the Git-Bash-absent fallback) rejects POSIX guards.
    assert.doesNotMatch(hook.command, /\bcommand\s+-v\b|&&|\|\||>\/dev\/null|2>&1/);
  }
});

test('copilot hooks point at the same inject script for both events', () => {
  const config = JSON.parse(fs.readFileSync(path.join(root, 'hooks', 'copilot-hooks.json'), 'utf8')).hooks;
  for (const event of ['sessionStart', 'subagentStart']) {
    for (const hook of config[event]) {
      assert.match(hook.bash, /inject\.js/);
      assert.match(hook.powershell, /inject\.js/);
    }
  }
});

test('every host manifest agrees the plugin is named principles', () => {
  const manifests = [
    '.claude-plugin/plugin.json',
    '.claude-plugin/marketplace.json',
    '.codex-plugin/plugin.json',
    '.github/plugin/plugin.json',
    '.github/plugin/marketplace.json',
    '.agents/plugins/marketplace.json',
  ];
  for (const rel of manifests) {
    const manifest = JSON.parse(fs.readFileSync(path.join(root, rel), 'utf8'));
    assert.equal(manifest.name, 'principles', `${rel} has the wrong name`);
    for (const plugin of manifest.plugins || []) {
      assert.equal(plugin.name, 'principles', `${rel} lists the wrong plugin name`);
    }
  }
  for (const rel of ['.claude-plugin/plugin.json', '.codex-plugin/plugin.json']) {
    const manifest = JSON.parse(fs.readFileSync(path.join(root, rel), 'utf8'));
    assert.equal(manifest.hooks, './hooks/claude-codex-hooks.json');
  }
});
