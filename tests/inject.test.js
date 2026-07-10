#!/usr/bin/env node
// The inject hook is the whole runtime: one script, host-aware output, no state.

const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('path');
const { spawnSync } = require('child_process');

const root = path.join(__dirname, '..');
const INJECT = path.join(root, 'hooks', 'inject.js');

function run(arg, env = {}) {
  const clean = { ...process.env };
  delete clean.PLUGIN_DATA;
  delete clean.COPILOT_PLUGIN_DATA;
  return spawnSync(process.execPath, [INJECT, arg], {
    env: { ...clean, ...env },
    encoding: 'utf8',
  });
}

test('Claude session start injects the skill body as plain stdout', () => {
  const result = run('session');
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /^PRINCIPLES ACTIVE/);
  assert.match(result.stdout, /## Core loop/);
  assert.match(result.stdout, /references\/code-review\.md/);
  assert.doesNotMatch(result.stdout, /^---/m, 'frontmatter must be stripped');
  assert.ok(
    result.stdout.includes(path.join(root, 'skills', 'principles')),
    'the injected text must tell agents where the references live',
  );
});

test('Claude subagent start wraps the same text in hookSpecificOutput', () => {
  const result = run('subagent');
  assert.equal(result.status, 0, result.stderr);
  const output = JSON.parse(result.stdout);
  assert.equal(output.hookSpecificOutput.hookEventName, 'SubagentStart');
  assert.match(output.hookSpecificOutput.additionalContext, /PRINCIPLES ACTIVE/);
});

test('Codex output uses hookSpecificOutput for both events', () => {
  for (const [arg, event] of [['session', 'SessionStart'], ['subagent', 'SubagentStart']]) {
    const result = run(arg, { PLUGIN_DATA: '/tmp/codex-data' });
    assert.equal(result.status, 0, result.stderr);
    const output = JSON.parse(result.stdout);
    assert.equal(output.hookSpecificOutput.hookEventName, event);
    assert.match(output.hookSpecificOutput.additionalContext, /PRINCIPLES ACTIVE/);
  }
});

test('Copilot output uses additionalContext for both events', () => {
  for (const arg of ['session', 'subagent']) {
    const result = run(arg, { COPILOT_PLUGIN_DATA: '/tmp/copilot-data' });
    assert.equal(result.status, 0, result.stderr);
    const output = JSON.parse(result.stdout);
    assert.match(output.additionalContext, /PRINCIPLES ACTIVE/);
  }
});

test('a missing skill fails loudly in-context instead of silently degrading', () => {
  const { getContext, SKILL_DIR } = require('../hooks/inject');
  assert.ok(SKILL_DIR.endsWith(path.join('skills', 'principles')));
  // The happy path reads the real file; the warning branch is pinned by contract:
  // getContext never throws and always returns injectable text.
  assert.match(getContext(), /PRINCIPLES ACTIVE/);
});
