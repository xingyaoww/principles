#!/usr/bin/env node
// The learn hook rides along with every user prompt: host-aware output,
// no state, and it must always point at a protocol file that exists.

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const root = path.join(__dirname, '..');
const LEARN = path.join(root, 'hooks', 'learn.js');

function run(env = {}) {
  const clean = { ...process.env };
  delete clean.PLUGIN_DATA;
  delete clean.COPILOT_PLUGIN_DATA;
  return spawnSync(process.execPath, [LEARN], {
    env: { ...clean, ...env },
    encoding: 'utf8',
  });
}

test('Claude user prompt submit emits the nudge as plain stdout', () => {
  const result = run();
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /^LEARNING LOOP/);
  assert.match(result.stdout, /never skip its privacy rules/);
});

test('Codex output wraps the nudge in hookSpecificOutput', () => {
  const result = run({ PLUGIN_DATA: '/tmp/codex-data' });
  assert.equal(result.status, 0, result.stderr);
  const output = JSON.parse(result.stdout);
  assert.equal(output.hookSpecificOutput.hookEventName, 'UserPromptSubmit');
  assert.match(output.hookSpecificOutput.additionalContext, /LEARNING LOOP/);
});

test('Copilot output uses additionalContext', () => {
  const result = run({ COPILOT_PLUGIN_DATA: '/tmp/copilot-data' });
  assert.equal(result.status, 0, result.stderr);
  const output = JSON.parse(result.stdout);
  assert.match(output.additionalContext, /LEARNING LOOP/);
});

test('the nudge points at a protocol file that exists', () => {
  const { getNudge } = require('../hooks/learn');
  const { SKILL_DIR } = require('../hooks/inject');
  const protocol = path.join(SKILL_DIR, 'references', 'upstreaming.md');
  assert.ok(getNudge().includes(protocol), 'the nudge must carry the absolute path to upstreaming.md');
  assert.ok(fs.existsSync(protocol), `nudge points at a missing file: ${protocol}`);
});
